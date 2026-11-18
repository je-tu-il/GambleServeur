// Lucky Arena 2 • Minecraft 1.20.1 / KubeJS 2001.6.5
// GUI uses the actual openChestGUI / slot API; decorative items cannot be taken.
var LA_MODES = ['SKYBLOCK LUCKY', 'PILIERS', 'LUCKY BEDWARS', 'CASINO BLACKJACK']
var LA_COLORS = ['aqua', 'red', 'green', 'gold']
var laHands = {}

function laId(p) { return String(p.uuid) }
function laCmd(p, command) {
    // Execute only our fixed commands with server authority, also for non-OP guests.
    if (command.indexOf('clear @s ') === 0) return Number(p.server.runCommandSilent(command.replace('@s', laId(p))))
    return p.server.runCommandSilent('execute as ' + laId(p) + ' at @s run ' + command)
}
function laScore(p, objective) {
    // Brigadier's execute-as fork returns success count, not the nested score.
    return Number(p.server.runCommandSilent('scoreboard players get #current ' + objective))
}
function laWallet(p) {
    if (!p.persistentData.laWelcome) {
        p.persistentData.laWelcome = true
        p.persistentData.laChips = 64
    }
    return Number(p.persistentData.laChips || 0)
}
function laPay(p, delta) { p.persistentData.laChips = laWallet(p) + delta }
function laText(s, c) { return Text.of(s).color(c || 'white').italic(false) }
function laItem(id, name, color, lore) {
    var item = Item.of('minecraft:' + id).withName(laText(name, color).bold())
    if (lore) item = item.withLore(lore.map(s => laText(s, 'gray')))
    return item
}
function laSlot(gui, index, item, action) {
    gui.slot(index % 9, Math.floor(index / 9), s => {
        s.item = item
        if (action) s.leftClicked = e => action()
    })
}
function laFrame(gui, rows) {
    gui.playerSlots = false
    gui.slot(0, 0, 8, rows - 1, s => {
        var edge = s.y === 0 || s.y === rows - 1 || s.x === 0 || s.x === 8
        s.item = laItem(edge ? 'black_stained_glass_pane' : 'gray_stained_glass_pane', ' ', 'dark_gray')
    })
}
function laLater(p, action) { p.server.scheduleInTicks(1, () => action()) }
function laClose(p) { p.closeMenu() }
function laLobbyOnly(p) {
    if (laScore(p, 'lb_state') !== 0) {
        p.tell(laText('Une partie est en cours. Revenez au lobby pour modifier les réglages.', 'red'))
        return false
    }
    return true
}
function laMenu(p) {
    var state = laScore(p, 'lb_state'), mode = laScore(p, 'lb_mode'), count = laScore(p, 'lb_players')
    p.openChestGUI(laText('✦ LUCKY ARENA • LE LOBBY', 'gold'), 6, gui => {
        laFrame(gui, 6)
        laSlot(gui, 4, laItem('nether_star', 'LUCKY ARENA', 'gold', ['Quatre expériences. Une seule arène.', 'Mode : ' + LA_MODES[mode], 'Places : ' + count + ' • ' + (state === 0 ? 'Lobby ouvert' : 'Partie en cours')]))
        var icons = ['grass_block', 'end_rod', 'red_bed', 'gold_ingot']
        var hints = ['Des îles de Lucky Blocks et un coffre complet.', 'Combat sur les piliers. Aucun arc.', 'Protégez votre lit pour réapparaître.', 'Une table privée. Tirer, rester, doubler, séparer.']
        ;[0,1,2,3].forEach(selectedMode => {
            var m = selectedMode
            laSlot(gui, 19 + m * 2, laItem(icons[m], (m === mode ? '✓ ' : '') + LA_MODES[m], LA_COLORS[m], [hints[m], 'Clic : sélectionner ce mode']), () => {
                if (!laLobbyOnly(p)) return
                laCmd(p, 'scoreboard players set #current lb_mode ' + selectedMode)
                laCmd(p, 'function lucky_arena:update_signs')
                laLater(p, () => laMenu(p))
            })
        })
        laSlot(gui, 37, laItem('player_head', count + ' PLACES', 'yellow', ['Clic : de 2 à 6 places', 'Le surplus de joueurs observe la partie.']), () => {
            if (!laLobbyOnly(p)) return
            laCmd(p, 'function lucky_arena:btn_toggle_players')
            laLater(p, () => laMenu(p))
        })
        laSlot(gui, 40, laItem('emerald', '▶ LANCER LA PARTIE', 'green', ['Mode : ' + LA_MODES[mode], 'Départ protégé en 3 secondes.', 'Seuls les participants reçoivent un emplacement.']), () => {
            if (!laLobbyOnly(p)) return
            laClose(p)
            laLater(p, () => laCmd(p, 'function lucky_arena:start'))
        })
        laSlot(gui, 43, laItem('golden_boots', 'PARKOUR', 'aqua', ['Dix sauts progressifs.', 'Chute : retour automatique au départ.']), () => {
            if (!laLobbyOnly(p)) return
            laClose(p); laLater(p, () => laCmd(p, 'function lucky_arena:parkour_start'))
        })
        laSlot(gui, 47, laItem('gold_ingot', 'SALON BLACKJACK', 'gold', ['Solde : ' + laWallet(p) + ' jetons', '64 jetons de bienvenue, une seule fois.', 'Or en inventaire : /casino depot']), () => {
            if (!laLobbyOnly(p)) return
            laLater(p, () => laCasino(p))
        })
        laSlot(gui, 49, laItem('book', 'COMMENT JOUER', 'aqua', ['Choisissez le mode puis le nombre de places.', 'Lancez depuis le menu ou le panneau.', 'Le dernier survivant gagne.', 'Bedwars : détruisez les lits adverses.', '/arena fonctionne aussi sans être OP.']))
        laSlot(gui, 51, laItem('recovery_compass', 'RETOUR AU LOBBY', 'red', ['Arrête la manche pour tous les joueurs.', 'Nettoie et réinitialise l’arène.']), () => {
            laLater(p, () => laConfirmReturn(p))
        })
    })
}
function laConfirmReturn(p) {
    p.openChestGUI(laText('Retour au lobby • Confirmer', 'gold'), 3, gui => {
        laFrame(gui, 3)
        laSlot(gui, 11, laItem('lime_concrete', 'CONFIRMER LE RETOUR', 'green', ['La manche de tous les joueurs sera arrêtée.']), () => {
            laClose(p); laLater(p, () => laCmd(p, 'function lucky_arena:tp_lobby'))
        })
        laSlot(gui, 15, laItem('red_concrete', 'CONTINUER À JOUER', 'red'), () => laLater(p, () => laMenu(p)))
    })
}

// Casino stakes are debited before dealing. The persistent wallet survives reloads.
// Active rounds are stored in persistentData and paid exactly once at settlement.
function laSave(p, st) {
    if (st) p.persistentData.laRound = JSON.stringify(st)
    else p.persistentData.remove('laRound')
}
function laRound(p) {
    var key = laId(p)
    if (!laHands[key] && p.persistentData.laRound) {
        try { laHands[key] = JSON.parse(String(p.persistentData.laRound)) } catch (err) { p.persistentData.remove('laRound') }
    }
    return laHands[key]
}
function laCard() { return Math.floor(Math.random() * 52) }
function laRank(c) { return c % 13 }
function laValue(cards) {
    var sum = 0, aces = 0
    cards.forEach(c => { var r = laRank(c); sum += r === 0 ? 11 : Math.min(r + 1, 10); if (r === 0) aces++ })
    while (sum > 21 && aces > 0) { sum -= 10; aces-- }
    return sum
}
function laNatural(cards) { return cards.length === 2 && laValue(cards) === 21 }
function laCardItem(c) {
    var suit = Math.floor(c / 13)
    return laItem(suit === 1 || suit === 2 ? 'red_dye' : 'paper', ['A','2','3','4','5','6','7','8','9','10','V','D','R'][laRank(c)] + [' ♠',' ♥',' ♦',' ♣'][suit], suit === 1 || suit === 2 ? 'red' : 'white')
}
function laCasino(p) {
    if (!laLobbyOnly(p)) return
    var st = laRound(p)
    if (st) { laGame(p); return }
    var balance = laWallet(p)
    p.openChestGUI(laText('♠ LE SALON • BLACKJACK ♣', 'gold'), 5, gui => {
        laFrame(gui, 5)
        laSlot(gui, 4, laItem('gold_block', balance + ' JETONS', 'gold', ['Choisissez une mise ci-dessous.', 'Les mises sont débitées immédiatement.', 'Victoire x2 • Blackjack x2,5 • Égalité remboursée.']))
        var bets = [1, 5, 10, 20]
        bets.forEach((bet, i) => {
            laSlot(gui, 19 + i * 2, laItem(balance >= bet ? 'gold_ingot' : 'gray_dye', 'MISER ' + bet, balance >= bet ? 'yellow' : 'dark_gray', ['Une partie contre le croupier.', 'Solde : ' + balance + ' jetons']), () => {
                if (!laLobbyOnly(p) || laRound(p)) return
                if (laWallet(p) < bet) { p.tell(laText('Solde insuffisant.', 'red')); return }
                laPay(p, -bet)
                var round = { hands: [[laCard(),laCard()]], stakes: [bet], dealer: [laCard(),laCard()], active: 0, split: false, settled: false }
                laHands[laId(p)] = round; laSave(p, round)
                if (laNatural(round.hands[0]) || laNatural(round.dealer)) laSettle(p)
                else laLater(p, () => laGame(p))
            })
        })
        laSlot(gui, 38, laItem('book', 'RÈGLES DE LA TABLE', 'aqua', ['Approchez 21 sans le dépasser.', 'Le croupier tire jusqu’à 17, reste sur 17 souple.', 'Double : une mise supplémentaire + une carte.', 'Split : même valeur, deux mains jouées séparément.', 'Fermer conserve votre partie. /casino la reprend.']))
        laSlot(gui, 42, laItem('compass', 'RETOUR AU MENU', 'white'), () => laLater(p, () => laMenu(p)))
    })
}
function laAdvance(p) {
    var st = laRound(p)
    st.active++
    laSave(p, st)
    if (st.active >= st.hands.length) laSettle(p)
    else laLater(p, () => laGame(p))
}
function laAction(p, action, expected) {
    var st = laRound(p)
    if (!st || st.settled || st.active !== expected) return
    var hand = st.hands[st.active], stake = st.stakes[st.active]
    if (action === 'hit') { hand.push(laCard()); laSave(p, st); if (laValue(hand) >= 21) laAdvance(p); else laLater(p, () => laGame(p)) }
    if (action === 'stand') laAdvance(p)
    if (action === 'double' && hand.length === 2 && laWallet(p) >= stake) {
        laPay(p, -stake); st.stakes[st.active] *= 2; hand.push(laCard()); laSave(p, st); laAdvance(p)
    }
    if (action === 'split' && !st.split && hand.length === 2 && Math.min(laRank(hand[0]) + 1,10) === Math.min(laRank(hand[1]) + 1,10) && laWallet(p) >= stake) {
        laPay(p, -stake); st.split = true
        st.hands = [[hand[0],laCard()],[hand[1],laCard()]]; st.stakes = [stake,stake]; laSave(p, st)
        laLater(p, () => laGame(p))
    }
}
function laGame(p) {
    var st = laRound(p)
    if (!st) { laCasino(p); return }
    var index = st.active
    var hand = st.hands[Math.min(index,st.hands.length-1)]
    p.openChestGUI(laText('♠ BLACKJACK • VOTRE TABLE', 'gold'), 6, gui => {
        laFrame(gui, 6)
        laSlot(gui, 4, laItem('gold_ingot', 'SOLDE : ' + laWallet(p), 'gold', ['Mise totale : ' + st.stakes.reduce((a,b) => a+b,0), st.settled ? st.summary : 'Main active : ' + (index+1)]))
        laSlot(gui, 10, laItem('skeleton_skull', 'CROUPIER', 'gray'))
        st.dealer.slice(0,6).forEach((c,i) => laSlot(gui, 11+i, !st.settled && i === 0 ? laItem('gray_dye', '? CARTE CACHÉE', 'gray') : laCardItem(c)))
        st.hands.forEach((cards, h) => {
            var row = h === 0 ? 27 : 36
            laSlot(gui, row, laItem('lime_dye', 'MAIN ' + (h+1) + ' : ' + laValue(st.hands[h]), h === index ? 'green' : 'yellow'))
            st.hands[h].slice(0,7).forEach((c,i) => laSlot(gui,row+1+i,laCardItem(c)))
        })
        if (!st.settled) {
            var enough = laWallet(p) >= st.stakes[index]
            var canDouble = hand.length === 2 && enough
            var canSplit = !st.split && hand.length === 2 && Math.min(laRank(hand[0])+1,10) === Math.min(laRank(hand[1])+1,10) && enough
            laSlot(gui, 46, laItem('lime_concrete', 'TIRER', 'green', ['Recevoir une carte.']), () => laAction(p,'hit',index))
            laSlot(gui, 48, laItem('yellow_concrete', 'RESTER', 'yellow', ['Valider cette main.']), () => laAction(p,'stand',index))
            laSlot(gui, 50, laItem(canDouble?'orange_concrete':'gray_concrete', 'DOUBLER', canDouble?'gold':'dark_gray', ['Débite une mise supplémentaire.', 'Tire une carte et termine cette main.']), canDouble ? () => laAction(p,'double',index) : null)
            laSlot(gui, 52, laItem(canSplit?'light_blue_concrete':'gray_concrete', 'SÉPARER', canSplit?'aqua':'dark_gray', ['Débite une mise supplémentaire.', 'Jouez ensuite les deux mains.']), canSplit ? () => laAction(p,'split',index) : null)
        } else {
            laSlot(gui, 48, laItem('emerald', 'NOUVELLE PARTIE', 'green', [st.summary, 'Les gains sont déjà crédités.']), () => {
                if (laRound(p) !== st) return
                delete laHands[laId(p)]; laSave(p, null); laLater(p, () => laCasino(p))
            })
            laSlot(gui, 50, laItem('compass', 'RETOUR AU LOBBY', 'gold'), () => {
                delete laHands[laId(p)]; laSave(p, null); laLater(p, () => laMenu(p))
            })
        }
    })
}
function laSettle(p) {
    var st = laRound(p)
    if (!st || st.settled) return
    while (laValue(st.dealer) < 17) st.dealer.push(laCard())
    var dealer = laValue(st.dealer), dealerBJ = laNatural(st.dealer)
    var paid = 0, labels = []
    st.hands.forEach((hand, i) => {
        var value = laValue(hand), bet = st.stakes[i], natural = !st.split && laNatural(hand)
        if (value > 21) labels.push('Dépassé')
        else if (natural && !dealerBJ) { paid += Math.floor(bet*2.5); labels.push('Blackjack !') }
        else if (dealerBJ && !natural) labels.push('Défaite')
        else if (value === dealer || (natural && dealerBJ)) { paid += bet; labels.push('Égalité') }
        else if (dealer > 21 || value > dealer) { paid += bet*2; labels.push('Victoire !') }
        else labels.push('Défaite')
    })
    st.settled = true
    st.summary = labels.join(' / ') + ' • Versement : ' + paid + ' jetons'
    laPay(p, paid); laSave(p, st)
    p.tell(laText('♠ ' + st.summary, 'gold'))
    laLater(p, () => laGame(p))
}

ServerEvents.commandRegistry(event => {
    var C = event.commands
    var playerAction = action => ctx => { var p = ctx.source.player; if (p) action(p); return 1 }
    event.register(C.literal('arena').executes(playerAction(laMenu)))
    event.register(C.literal('menu').executes(playerAction(laMenu)))
    event.register(C.literal('casino').executes(playerAction(laCasino))
        .then(C.literal('start').executes(playerAction(laCasino)))
        .then(C.literal('blackjack').executes(playerAction(laCasino)))
        .then(C.literal('depot').executes(playerAction(p => {
            if (!laLobbyOnly(p)) return
            var count = laCmd(p, 'clear @s minecraft:gold_ingot 0')
            if (count <= 0) { p.tell(laText('Aucun lingot en inventaire. Fermez le menu avant de déposer.', 'yellow')); return }
            var removed = laCmd(p, 'clear @s minecraft:gold_ingot')
            laPay(p, removed); p.tell(laText(removed + ' lingots déposés. Solde : ' + laWallet(p), 'gold'))
        })))
        .then(C.literal('retrait').executes(playerAction(p => {
            if (!laLobbyOnly(p) || laRound(p)) return
            var amount = laWallet(p)
            if (amount <= 0) return
            laPay(p,-amount); laClose(p)
            p.server.scheduleInTicks(2, () => p.give(Item.of('minecraft:gold_ingot', amount)))
        }))))
})
ItemEvents.rightClicked('minecraft:compass', event => {
    if (event.item.nbt && event.item.nbt.lb_menu) { laMenu(event.player); event.cancel() }
})
BlockEvents.rightClicked(event => {
    if (event.item.id === 'minecraft:compass' && event.item.nbt && event.item.nbt.lb_menu) {
        laMenu(event.player)
        event.cancel()
    }
})
// Q-deposits belong to the actual thrower, never to the nearest bystander.
ItemEvents.dropped('minecraft:gold_ingot', event => {
    var p = event.player
    if (p.x < -31 || p.x > -17 || p.y < 151 || p.y > 157 || Math.abs(p.z) > 9 || laScore(p,'lb_state') !== 0) return
    var amount = Number(event.item.count)
    if (amount <= 0) return
    event.item.count = 0
    laPay(p, amount)
    p.tell(laText('♠ Dépôt : ' + amount + ' lingot(s) • Solde : ' + laWallet(p), 'gold'))
    laLater(p, () => laCasino(p))
})
ItemEvents.dropped('minecraft:compass', event => {
    if (event.item.nbt && event.item.nbt.lb_menu) event.cancel()
})
PlayerEvents.tick(event => {
    var p = event.player
    if (p.tags.contains('lb_open_menu')) { p.removeTag('lb_open_menu'); laMenu(p) }
    if (p.tags.contains('lb_open_casino')) { p.removeTag('lb_open_casino'); laCasino(p) }
})
PlayerEvents.loggedIn(event => {
    var p = event.player
    if (laScore(p,'lb_state') === 0) {
        p.removeTag('lb_arrived')
        ;['in_game','dead','p1','p2','p3','p4','p5','p6'].forEach(t => p.removeTag(t))
    } else if (!p.tags.contains('in_game')) {
        laCmd(p,'gamemode spectator @s')
        laCmd(p,'tp @s 0 100 0')
        p.tell(laText('Une manche est en cours. Vous rejoindrez le lobby à la fin.', 'gold'))
    }
})
// Cancel damage between players in the hub, including knockback.
EntityEvents.hurt('minecraft:player', event => {
    if (event.entity.y >= 148 && laScore(event.entity,'lb_state') === 0) event.cancel()
})
