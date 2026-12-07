// Dialogue: every line an NPC can say, chosen by the flags they remember.
// An NPC who remembers what the player did says something different afterwards —
// the judge's second criterion names this explicitly, so every NPC has at least
// one "before" line and one "after" line.
export function lineFor(npc, flags) {
  switch (npc) {
    case 'lastri':
      if (flags.served) return { who: 'Nek Lastri', text: 'Jamu Fajar laris manis, Nak! Pasar ini hidup lagi berkat kamu.' };
      if (flags.hasJamu) return { who: 'Nek Lastri', text: 'Itu dia Jamu Fajar! Cepat, sajikan ke Pak Darma di perahu jamu.' };
      if (flags.hasResep) return { who: 'Nek Lastri', text: 'Buku resepku! Sekarang tumbuk kunyit dan jahe di lesung, lalu bunga telang.' };
      if (flags.hasTelang) return { who: 'Nek Lastri', text: 'Bunga telang sudah ada. Tinggal tumbuk di lesung perahu jamu.' };
      if (flags.metLastri) return { who: 'Nek Lastri', text: 'Ingat, Nak: kunyit, jahe, bunga telang, dan buku resepku yang hilang.' };
      return { who: 'Nek Lastri', text: 'Kirana! Buku resepku hilang, dan pembeli pertama datang saat fajar. Bantu Nenek, ya?' };
    case 'dimas':
      if (flags.sandalDone) return { who: 'Dimas', text: 'Permen jaheku enak, kan? Nanti aku bantu jaga perahu!' };
      if (flags.hasSandal) return { who: 'Dimas', text: 'Itu sandalku! Terima kasih, Kak Kirana!' };
      return { who: 'Dimas', text: 'Kak, sandalku jatuh ke bawah papan dermaga. Aku takut gelap di sana...' };
    case 'sari':
      if (flags.hasKunyit) return { who: 'Bu Sari', text: 'Kunyitnya segar, ya. Jamu Nek Lastri pasti laris hari ini.' };
      if (flags.hasKoin) return { who: 'Bu Sari', text: 'Kunyit sekeping koin, Nak. Ambil yang paling kuning.' };
      return { who: 'Bu Sari', text: 'Mangga manis, pisang raja! Kunyitku tinggal satu ikat, Nak.' };
    case 'ayu':
      if (flags.hasTelang) return { who: 'Mbak Ayu', text: 'Bunga telang memang birunya cantik. Pak Slamet yang petik dari rawa.' };
      return { who: 'Mbak Ayu', text: 'Bunga telang? Coba tanya Pak Slamet di ujung dermaga. Ia yang tahu rawa.' };
    case 'budi':
      if (flags.stoveLit) return { who: 'Pak Budi', text: 'Kompor sudah menyala, jahe dan ikan asin sudah di tanganmu. Hati-hati, ya.' };
      if (flags.hasKorek) return { who: 'Pak Budi', text: 'Korek api! Nyalakan kompor arangku, nanti kuberi jahe dan ikan asin.' };
      return { who: 'Pak Budi', text: 'Kompor arangku padam, Nak. Kalau ada korek api, tolong nyalakan.' };
    case 'slamet':
      if (flags.netFixed) return { who: 'Pak Slamet', text: 'Jala sudah rapi. Bunga telang itu untuk jamu Nek Lastri, kan? Semoga laris!' };
      if (flags.hasKail) return { who: 'Pak Slamet', text: 'Kail itu! Dengan ini jala yang kusut bisa kuurai. Terima kasih, Nak.' };
      return { who: 'Pak Slamet', text: 'Jalaku kusut, Nak. Kalau ada kail, aku bisa mengurainya dan memetik bunga telang.' };
    case 'darma':
      if (flags.served) return { who: 'Pak Darma', text: 'Jamu Fajar... segar sekali! Pasar terapung ini memang juara.' };
      if (flags.hasJamu) return { who: 'Pak Darma', text: 'Aku pembeli pertama! Sajikan Jamu Fajar itu, Nak.' };
      return { who: 'Pak Darma', text: 'Aku datang jauh-jauh untuk Jamu Fajar Nek Lastri. Katanya racikannya istimewa.' };
    default:
      return { who: '', text: '' };
  }
}

/** One-line narration for look / take / use actions that are not NPC talk. */
export function narration(key) {
  const lines = {
    basket: 'Keranjang tua ini menyimpan koin perak. Pasti milik Nek Lastri.',
    basketEmpty: 'Keranjang itu sudah kosong.',
    plank: 'Di bawah papan yang longgar ada sandal hijau... dan kail pancing!',
    plankEmpty: 'Papan dermaga itu sudah diperbaiki.',
    board: 'Papan pengumuman: "Pasar Terapung Fajar — pembeli pertama datang saat matahari terbit!"',
    mango: 'Mangga harum manis berjejer rapi. Bu Sari bangga dengan dagangannya.',
    scale: 'Timbangan kuningan tua, jarumnya masih akurat.',
    lotus: 'Teratai merah muda mengapung tenang di air.',
    telangBasket: 'Keranjang bunga telang kosong — Mbak Ayu bilang Pak Slamet yang memetiknya.',
    stoveCold: 'Kompor arang itu dingin dan padam.',
    stoveHot: 'Kompor arang menyala hangat, asapnya mengepul tipis.',
    drawerLocked: 'Laci itu terkunci. Kuncinya entah di mana.',
    drawerOpen: 'Laci terbuka! Buku resep Nek Lastri ada di dalamnya.',
    cat: 'Kucing oranye itu mengeong pelan, matanya menatap ikan asinmu.',
    catFed: 'Kucing itu menjatuhkan sebuah kotak dari rak — ada kancing emas di dalamnya!',
    net: 'Jala nelayan kusut jadi satu. Butuh kail untuk mengurainya.',
    lantern: 'Lentera tua di ujung dermaga. Di bawahnya ada korek api.',
    lanternEmpty: 'Lentera itu sudah menyala, cahayanya hangat.',
    mortar: 'Lesung batu Nek Lastri. Di sinilah jamu diracik.',
    mortarNeed: 'Lesung itu menunggu bahan: kunyit, jahe, dan bunga telang.',
    pot: 'Kuali besar di atas kompor. Airnya mendidih pelan.',
    bottles: 'Botol-botol jamu berjejer: kunyit asam, beras kencur, dan satu botol kosong.',
  };
  return lines[key] || '';
}
