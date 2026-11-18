function safeClose(p) {
    if (!p) return
    try { p.closeMenu() } catch(e1) {
        try { p.doCloseContainer() } catch(e2) {
            try { p.closeContainer() } catch(e3) {}
        }
    }
}
// Priority: 0
// ============================================================
// CASINO BLACKJACK - Mode 3 Lucky Arena
// - Les joueurs jettent (Q) des lingots d'or sur la table pour miser
// - Valeur affichée au-dessus de chaque lingot via armor stand
// - GUI Chest 6 rangées : cartes dealer, cartes joueur, 4 boutons
//   TIRER / RESTER / DOUBLER / SÉPARER (grisés si non applicable)
// ============================================================

// ===== CONSTANTES =====
const TABLE_X1 = -6, TABLE_X2 = -4
const TABLE_Y  = 151
const TABLE_Z1 = -2, TABLE_Z2 =  2
const TABLE_CENTER_Y = 152  // hauteur display armor stands

const CARD_NAMES  = ['2','3','4','5','6','7','8','9','10','J','Q','K','A']
const CARD_VALUES = [ 2,  3,  4,  5,  6,  7,  8,  9,  10, 10, 10, 10, 11]
const CARD_SUITS  = ['\u2660','\u2665','\u2666','\u2663']

// ===== STATE PAR JOUEUR =====
// bjState[uuid] = { bet, hand, hand2, dealerHand, split, doubled, done, done2 }
let bjState = {}
// betAmounts[uuid] = nombre de lingots sur la table
let betAmounts = {}

// ===== UTILS CARTES =====
function drawCard() {
    let s   = CARD_SUITS[Math.floor(Math.random() * 4)]
    let idx = Math.floor(Math.random() * 13)
    return { name: CARD_NAMES[idx], val: CARD_VALUES[idx], suit: s, ace: idx === 12 }
}

function handValue(hand) {
    let total = 0, aces = 0
    for (let c of hand) { total += c.val; if (c.ace) aces++ }
    while (total > 21 && aces > 0) { total -= 10; aces-- }
    return total
}

function handStr(hand) {
    return hand.map(c => c.name + c.suit).join('  ')
}

function cardItem(card) {
    // Représente une carte avec un item coloré
    let color = (card.suit === '\u2665' || card.suit === '\u2666') ? 'red_wool' : 'black_wool'
    return Item.of(color).withName(
        Text.of(card.name + card.suit).color(
            (card.suit === '\u2665' || card.suit === '\u2666') ? 0xFF4444 : 0x222222
        ).bold()
    )
}

// ===== DETECT ITEMS DROPPÉS SUR LA TABLE =====
// Toutes les 20 ticks on scanne les items sur la table et met à jour les bets
ServerEvents.tick(event => {
    // Seulement si lb_state=1 et lb_mode=3 (casino actif)
    // On ne peut pas lire scoreboards facilement en KubeJS tick, on vérifie via entities
    // Scan items gold_ingot sur la table
    let world = event.level
    if (!world) return

    // Seulement 1 fois par seconde (20 ticks)
    if (world.time % 20 !== 0) return

    // Trouver tous les items gold_ingot dans la zone table
    world.getEntitiesWithin(
        AABB.of(TABLE_X1 - 1, TABLE_Y - 1, TABLE_Z1 - 1, TABLE_X2 + 1, TABLE_Y + 2, TABLE_Z2 + 1)
    ).forEach(entity => {
        if (entity.type !== 'minecraft:item') return
        let stack = entity.item
        if (!stack || stack.id !== 'minecraft:gold_ingot') return

        // Chercher le joueur le plus proche pour attribuer la mise
        let nearest = null, nearDist = 999
        world.players.forEach(p => {
            if (p.gameMode.toString() !== 'adventure') return
            let d = p.distanceTo(entity)
            if (d < nearDist && d < 6) { nearDist = d; nearest = p }
        })
        if (!nearest) return

        let uuid = nearest.uuid.toString()
        if (!betAmounts[uuid]) betAmounts[uuid] = 0
        betAmounts[uuid] += stack.count
        entity.discard() // supprimer l'item de la table

        // Mettre à jour l'armor stand de mise
        spawnOrUpdateBetStand(world, nearest, betAmounts[uuid])

        nearest.tell(
            Text.of('[CASINO] Mise : ').color(0xFFD700).bold()
            .append(Text.of(betAmounts[uuid] + ' lingot(s)').color(0xFFFF00))
        )
    })
})

function spawnOrUpdateBetStand(world, player, amount) {
    // Supprimer l'ancien armor stand de ce joueur
    let uuid = player.uuid.toString()
    world.getEntitiesWithin(
        AABB.of(TABLE_X1 - 1, TABLE_CENTER_Y - 1, TABLE_Z1 - 1, TABLE_X2 + 1, TABLE_CENTER_Y + 2, TABLE_Z2 + 1)
    ).forEach(e => {
        if (e.type === 'minecraft:armor_stand' && e.customName && e.customName.toString().includes(player.username)) {
            e.discard()
        }
    })

    // Trouver la position Z selon le slot du joueur
    let pz = player.z
    world.createEntity('minecraft:armor_stand')
        .setPos(TABLE_X1 + 1, TABLE_CENTER_Y, Math.max(TABLE_Z1, Math.min(TABLE_Z2, pz)))
        .setCustomName(Text.of(player.username + ' : ' + amount + ' \uD83D\uDCD9').color(0xFFD700).bold())
        .setCustomNameVisible(true)
        .setInvisible(true)
        .setMarker(true)
        .spawn()
}

// ===== COMMANDE POUR OUVRIR LE JEU (depuis le lobby casino) =====
ServerEvents.commandRegistry(event => {
    const { commands: Commands } = event
    event.register(
        Commands.literal('casino')
            .then(Commands.literal('start')
                .executes(ctx => {
                    let player = ctx.source.player
                    if (player) startBlackjack(player)
                    return 1
                })
            )
            .then(Commands.literal('blackjack')
                .executes(ctx => {
                    let player = ctx.source.player
                    if (player) startBlackjack(player)
                    return 1
                })
            )
    )
})

// ===== DEMARRER UNE PARTIE =====
function startBlackjack(player) {
    let uuid = player.uuid.toString()
    let bet = betAmounts[uuid] || 0

    if (bet <= 0) {
        player.tell(
            Text.of('[CASINO] Vous n\'avez pas encore mise ! Jetez des lingots d\'or sur la table.').color(0xFF4444)
        )
        return
    }

    // Vérifier que le joueur a les lingots dans son inventaire (ou on accepte la mise déjà droppée)
    let hand = [drawCard(), drawCard()]
    let dealerHand = [drawCard(), drawCard()]

    bjState[uuid] = {
        bet: bet,
        hand: hand,
        hand2: null,
        dealerHand: dealerHand,
        split: false,
        doubled: false,
        done: false,
        done2: true,
        currentHand: 1
    }

    openGameGUI(player)
}

// ===== INTERFACE DE JEU =====
function openGameGUI(player) {
    let uuid = player.uuid.toString()
    let state = bjState[uuid]
    if (!state) return

    let hv  = handValue(state.hand)
    let hv2 = state.hand2 ? handValue(state.hand2) : null
    let dv  = handValue(state.dealerHand)

    // Vérifier blackjack naturel ou bust immédiat
    if (hv === 21 && state.hand.length === 2) {
        endGame(player, 'blackjack')
        return
    }
    if (hv > 21) {
        endGame(player, 'bust')
        return
    }

    // Conditions des boutons
    let canDouble = (state.hand.length === 2 && !state.split && !state.doubled)
    let canSplit  = (
        state.hand.length === 2 &&
        state.hand[0].name === state.hand[1].name &&
        !state.split
    )

    player.openChest(6, Text.of('  \u2660 BLACKJACK \u2660  Mise: ' + state.bet + ' lingots').color(0xFFD700).bold(), inv => {
        // ===== LIGNE 0 : CROUPIER =====
        inv.set(0, Item.of('gray_stained_glass_pane').withName(Text.of('--- CROUPIER ---').color(0x888888)))
        // Carte cachée du croupier
        inv.set(1, Item.of('gray_wool').withName(Text.of('[?]').color(0x666666).italic()))
        // Carte visible
        if (state.dealerHand[1]) inv.set(2, cardItem(state.dealerHand[1]))
        inv.set(8, Item.of('gray_stained_glass_pane').withName(Text.of('Croupier: ?+' + state.dealerHand[1].val).color(0xAAAAAA)))

        // ===== LIGNE 1-2 : SÉPARATEUR =====
        for (let i = 9; i < 27; i++) {
            inv.set(i, Item.of('black_stained_glass_pane').withName(Text.of(' ')))
        }

        // ===== LIGNE 3 : CARTES DU JOUEUR =====
        inv.set(27, Item.of('lime_stained_glass_pane').withName(Text.of('--- VOS CARTES ---').color(0x44FF44)))
        let col = 28
        for (let c of state.hand) { inv.set(col++, cardItem(c)) }
        // Affichage valeur main
        let valColor = hv > 21 ? 0xFF2222 : (hv === 21 ? 0xFFD700 : 0x44FF44)
        inv.set(35, Item.of('lime_stained_glass_pane').withName(Text.of('Valeur: ' + hv).color(valColor).bold()))

        // ===== LIGNE 4 : MAIN 2 (si split) =====
        if (state.hand2) {
            for (let i = 36; i < 45; i++) inv.set(i, Item.of('yellow_stained_glass_pane').withName(Text.of(' ')))
            let col2 = 37
            for (let c of state.hand2) { inv.set(col2++, cardItem(c)) }
            let vc2 = hv2 > 21 ? 0xFF2222 : (hv2 === 21 ? 0xFFD700 : 0x44FF44)
            inv.set(44, Item.of('yellow_stained_glass_pane').withName(Text.of('Main 2: ' + hv2).color(vc2).bold()))
        }

        // ===== LIGNE 5 : BOUTONS =====
        // TIRER (slot 45)
        inv.set(45,
            Item.of('lime_concrete').withName(Text.of('  TIRER  ').color(0x00FF00).bold())
                .withLore([Text.of('Prendre une carte').color(0xAAAAAA)])
        )
        // RESTER (slot 46)
        inv.set(46,
            Item.of('yellow_concrete').withName(Text.of('  RESTER  ').color(0xFFFF00).bold())
                .withLore([Text.of('Garder vos cartes').color(0xAAAAAA)])
        )
        // DOUBLER (slot 47) - grisé si non dispo
        if (canDouble) {
            inv.set(47,
                Item.of('orange_concrete').withName(Text.of('  DOUBLER  ').color(0xFF8800).bold())
                    .withLore([Text.of('x2 la mise, 1 carte').color(0xAAAAAA)])
            )
        } else {
            inv.set(47,
                Item.of('gray_concrete').withName(Text.of('  DOUBLER  ').color(0x666666).strikethrough())
                    .withLore([Text.of('Non disponible').color(0x555555)])
            )
        }
        // SÉPARER (slot 48) - grisé si non dispo
        if (canSplit) {
            inv.set(48,
                Item.of('light_blue_concrete').withName(Text.of('  SEPARER  ').color(0x44AAFF).bold())
                    .withLore([Text.of('Diviser la paire').color(0xAAAAAA)])
            )
        } else {
            inv.set(48,
                Item.of('gray_concrete').withName(Text.of('  SEPARER  ').color(0x666666).strikethrough())
                    .withLore([Text.of('Non disponible').color(0x555555)])
            )
        }
        // Info mise (slot 53)
        inv.set(53,
            Item.of('gold_ingot').withName(Text.of('Mise: ' + state.bet + ' lingots').color(0xFFD700))
                .withLore([Text.of('Blackjack Lucky Arena').color(0x888888)])
        )

        // ===== GESTION DES CLICS =====
        inv.addSlotListener((slotId, clickType, clickedItem, containerPlayer) => {
            let pUuid = containerPlayer.uuid.toString()
            let st = bjState[pUuid]
            if (!st) return

            if (slotId === 45) {
                // TIRER
                safeClose(containerPlayer)
                st.hand.push(drawCard())
                let nv = handValue(st.hand)
                containerPlayer.tell(Text.of('[Carte] ' + handStr(st.hand) + ' = ' + nv).color(0xFFD700))
                if (nv >= 21) endGame(containerPlayer, nv > 21 ? 'bust' : 'stand')
                else openGameGUI(containerPlayer)

            } else if (slotId === 46) {
                // RESTER
                safeClose(containerPlayer)
                endGame(containerPlayer, 'stand')

            } else if (slotId === 47 && canDouble) {
                // DOUBLER
                safeClose(containerPlayer)
                st.bet *= 2
                st.doubled = true
                st.hand.push(drawCard())
                let nv = handValue(st.hand)
                containerPlayer.tell(Text.of('[Double] ' + handStr(st.hand) + ' = ' + nv).color(0xFF8800))
                endGame(containerPlayer, nv > 21 ? 'bust' : 'stand')

            } else if (slotId === 48 && canSplit) {
                // SÉPARER
                safeClose(containerPlayer)
                st.split = true
                st.hand2 = [st.hand.pop()]
                st.hand.push(drawCard())
                st.hand2.push(drawCard())
                containerPlayer.tell(Text.of('[Split] Main 1: ' + handStr(st.hand) + ' | Main 2: ' + handStr(st.hand2)).color(0x44AAFF))
                openGameGUI(containerPlayer)
            }
        })
    })
}

// ===== FIN DE PARTIE =====
function endGame(player, reason) {
    let uuid = player.uuid.toString()
    let state = bjState[uuid]
    if (!state) return

    // Révéler les cartes du croupier et jouer sa main
    let dh = state.dealerHand
    while (handValue(dh) < 17) dh.push(drawCard())
    let dv = handValue(dh)
    let hv = handValue(state.hand)
    let hv2 = state.hand2 ? handValue(state.hand2) : null

    let result = computeResult(hv, dv, reason, false)
    let result2 = hv2 !== null ? computeResult(hv2, dv, 'stand', false) : null

    // Ouvrir GUI de résultat
    openResultGUI(player, state, dv, hv, hv2, result, result2)
}

function computeResult(pv, dv, reason, isBlackjack) {
    if (reason === 'bust') return 'lose'
    if (reason === 'blackjack') return 'blackjack'
    if (dv > 21) return 'win'
    if (pv > dv) return 'win'
    if (pv === dv) return 'push'
    return 'lose'
}

function openResultGUI(player, state, dv, hv, hv2, result, result2) {
    let uuid = player.uuid.toString()

    let totalGain = 0
    let r1label = resultLabel(result)
    totalGain += gainAmount(result, state.bet)
    if (result2) totalGain += gainAmount(result2, state.bet)

    let bgItem = resultBg(result)
    let title = Text.of(r1label + (result2 ? ' / ' + resultLabel(result2) : '')).color(resultColor(result)).bold()

    player.openChest(3, title, inv => {
        // Remplir fond
        for (let i = 0; i < 27; i++) inv.set(i, Item.of(bgItem).withName(Text.of(' ')))

        // Cartes joueur
        let col = 1
        for (let c of state.hand) { if (col < 5) inv.set(col++, cardItem(c)) }
        inv.set(5, Item.of('lime_stained_glass_pane').withName(Text.of('Vos cartes: ' + hv).color(0x44FF44).bold()))

        // Cartes croupier
        let col2 = 10
        for (let c of state.dealerHand) { if (col2 < 14) inv.set(col2++, cardItem(c)) }
        inv.set(14, Item.of('gray_stained_glass_pane').withName(Text.of('Croupier: ' + dv).color(0xAAAAAA).bold()))

        // Résultat
        inv.set(22, Item.of(totalGain >= 0 ? 'gold_ingot' : 'iron_nugget')
            .withName(Text.of(totalGain >= 0 ? '+' + totalGain + ' lingots' : totalGain + ' lingots').color(totalGain >= 0 ? 0xFFD700 : 0xFF4444).bold())
        )

        // Bouton rejouer
        inv.set(26, Item.of('green_concrete').withName(Text.of('>> REJOUER <<').color(0x00FF00).bold())
            .withLore([Text.of('Ferme et remet votre mise').color(0xAAAAAA)])
        )

        inv.addSlotListener((slotId, clickType, clickedItem, containerPlayer) => {
            if (slotId === 26) {
                safeClose(containerPlayer)
                // Rendre les gains / prendre les pertes
                applyGains(containerPlayer, state.bet, totalGain)
                delete bjState[containerPlayer.uuid.toString()]
                delete betAmounts[containerPlayer.uuid.toString()]
                containerPlayer.tell(Text.of('[CASINO] Session terminee ! Jetez a nouveau des lingots pour remiser.').color(0xFFD700))
            }
        })
    })

    // Annoncer dans le chat
    announceResult(player, result, result2, hv, hv2, dv, state.bet, totalGain)
}

function announceResult(player, result, result2, hv, hv2, dv, bet, gain) {
    let world = player.server
    let msg1 = '[CASINO] ' + player.username + ' : ' + resultLabel(result) + ' (' + hv + ' vs ' + dv + ')'
    let msg2 = gain >= 0 ? ' +' + gain + ' lingots' : ' ' + gain + ' lingots'
    world.tell(Text.of(msg1 + msg2).color(gain >= 0 ? 0xFFD700 : 0xFF4444))
}

function applyGains(player, bet, gain) {
    if (gain > 0) {
        // Rendre bet + gain
        player.give(Item.of('minecraft:gold_ingot', bet + gain))
    } else if (gain === 0) {
        // Push : rendre la mise
        player.give(Item.of('minecraft:gold_ingot', bet))
    }
    // lose : rien
}

function gainAmount(result, bet) {
    if (result === 'blackjack') return Math.floor(bet * 1.5)
    if (result === 'win') return bet
    if (result === 'push') return 0
    return -bet
}

function resultLabel(result) {
    if (result === 'blackjack') return 'BLACKJACK!'
    if (result === 'win') return 'VICTOIRE!'
    if (result === 'push') return 'EGALITE'
    if (result === 'bust') return 'BUST'
    return 'DEFAITE'
}

function resultColor(result) {
    if (result === 'blackjack') return 0xFFD700
    if (result === 'win') return 0x44FF44
    if (result === 'push') return 0xAAAAFF
    return 0xFF4444
}

function resultBg(result) {
    if (result === 'blackjack') return 'yellow_stained_glass_pane'
    if (result === 'win') return 'lime_stained_glass_pane'
    if (result === 'push') return 'light_blue_stained_glass_pane'
    return 'red_stained_glass_pane'
}
