/* Página de colección: todos los productos, filtrables por categoría (?c=rings …), en inglés o español */

const CATS = [
  { id: 'all', en: 'All', es: 'Todo' },
  { id: 'rings', en: 'Rings', es: 'Anillos' },
  { id: 'necklaces', en: 'Necklaces', es: 'Collares' },
  { id: 'earrings', en: 'Earrings', es: 'Aretes' },
  { id: 'bracelets', en: 'Bracelets', es: 'Pulseras' },
  { id: 'brooches', en: 'Brooches', es: 'Broches' },
  { id: 'home', en: 'Home', es: 'Hogar' },
];

// Catálogo: cambia o añade piezas aquí (img, categoría, nombres, descripción y precio)
const PRODUCTS = [
  // New Arrivals (fotos editoriales; precio a consultar: price null)
  {"cat": "necklaces", "img": "img/na-01.webp", "en": "Turquoise Cabochon Necklace", "es": "Collar con cabujón turquesa", "den": "Gold-tone curb chain", "des": "Cadena barbada dorada", "price": null},
  {"cat": "bracelets", "img": "img/na-02.webp", "en": "Starfish Cabochon Bangle", "es": "Brazalete de cabujones con estrella", "den": "White cabochons, crystal starfish", "des": "Cabujones blancos, estrella de cristal", "price": null},
  {"cat": "necklaces", "img": "img/na-03.webp", "en": "Pearl Torsade Necklace", "es": "Collar torsade de perlas", "den": "Faux pearl strands, pavé centrepiece", "des": "Hilos de perlas sintéticas, centro con pavé", "price": null},
  {"cat": "brooches", "img": "img/na-04.webp", "en": "Leaping Panther Brooch", "es": "Broche de pantera", "den": "Matte gold-tone, crystal collar", "des": "Tono dorado mate, collar de cristales", "price": null},
  {"cat": "earrings", "img": "img/na-05.webp", "en": "Turquoise Drop Earrings", "es": "Aretes colgantes turquesa", "den": "Double cabochon, gold-tone", "des": "Doble cabujón, tono dorado", "price": null},
  {"cat": "bracelets", "img": "img/na-06.webp", "en": "Pearl Link Bracelet", "es": "Pulsera de eslabones con perlas", "den": "Gold-tone links, faux pearls & pavé", "des": "Eslabones dorados, perlas y pavé", "price": null},
  {"cat": "necklaces", "img": "img/na-07.webp", "en": "Crystal Link Collar", "es": "Collar de eslabones con cristales", "den": "Gold-tone links, crystal bands", "des": "Eslabones dorados, bandas de cristal", "price": null},
  {"cat": "bracelets", "img": "img/na-08.webp", "en": "Gold Bangle Stack", "es": "Set de brazaletes dorados", "den": "Pavé, pearl tips & jewelled", "des": "Pavé, puntas de perla y piedras", "price": null},
  // Catálogo real de Aram (61 piezas, de data/products.json en arturo/catalogo-real). Precios en USD.
  {"id": "vb-r001", "cat": "rings", "img": "img/pieces/vb-r001.jpg", "en": "Ruby Red Square Rhinestone Cocktail Ring", "es": "Anillo de cóctel con cristal cuadrado rojo rubí", "den": "Gold plated, ruby red rhinestone", "des": "Baño de oro, cristal rojo rubí", "price": 80},
  {"id": "vb-r002", "cat": "rings", "img": "img/pieces/vb-r002.jpg", "en": "Blue Square Rhinestone Domed Cocktail Ring", "es": "Anillo de cóctel abombado con cristal cuadrado azul", "den": "Gold plated, blue rhinestone", "des": "Baño de oro, cristal azul", "price": 110},
  {"id": "vb-r003", "cat": "rings", "img": "img/pieces/vb-r003.jpg", "en": "Multicolor Glass Cabochon Cocktail Ring", "es": "Anillo de cóctel con cabujones de vidrio multicolor", "den": "Gold plated, multicolour glass cabochons", "des": "Baño de oro, cabujones de vidrio multicolor", "price": 90},
  {"id": "vb-r004", "cat": "rings", "img": "img/pieces/vb-r004.jpg", "en": "Round Rhinestone Filigree Cocktail Ring", "es": "Anillo de cóctel de filigrana con cristal redondo", "den": "Rhinestone, filigree setting", "des": "Cristal, montaje de filigrana", "price": 65},
  {"id": "vb-r005", "cat": "rings", "img": "img/pieces/vb-r005.jpg", "en": "Art Deco-Style Marquise Cubic Zirconia Ring", "es": "Anillo estilo Art Déco con zirconia marquesa", "den": "18K gold electroplated, marquise cubic zirconia", "des": "Electrochapado en oro de 18K, zirconia cúbica marquesa", "price": 65},
  {"id": "vb-r006", "cat": "rings", "img": "img/pieces/vb-r006.jpg", "en": "18K Gold Electroplated Rhinestone Ring", "es": "Anillo electrochapado en oro de 18K con cristal", "den": "18K gold electroplated, rhinestone", "des": "Electrochapado en oro de 18K, cristal", "price": 70},
  {"id": "vb-n001", "cat": "necklaces", "img": "img/pieces/vb-n001.jpg", "en": "Givenchy Triple Curb Link Collar Necklace", "es": "Givenchy — Collar gargantilla de triple eslabón barbado", "den": "Givenchy · 1980s", "des": "Givenchy · 1980s", "price": 400},
  {"id": "vb-n002", "cat": "necklaces", "img": "img/pieces/vb-n002.jpg", "en": "1980s Pavé Leaf & Faux Pearl Triple Chain Choker", "es": "Gargantilla de triple cadena con hojas pavé y perlas de imitación, años 80", "den": "1980s", "des": "1980s", "price": 135},
  {"id": "vb-n003", "cat": "necklaces", "img": "img/pieces/vb-n003.jpg", "en": "Givenchy Logo Matte Double Anchor Link Necklace", "es": "Givenchy — Collar de doble eslabón ancla mate con logo", "den": "Givenchy · 1970s", "des": "Givenchy · 1970s", "price": 450},
  {"id": "vb-n004", "cat": "necklaces", "img": "img/pieces/vb-n004.jpg", "en": "Mary McFadden for Franklin Mint Faux Pearl Hercules Knot Necklace", "es": "Mary McFadden for Franklin Mint — Collar de perlas de imitación con nudo de Hércules", "den": "Mary McFadden", "des": "Mary McFadden", "price": 250},
  {"id": "vb-n005", "cat": "necklaces", "img": "img/pieces/vb-n005.jpg", "en": "Napier Panther Link Choker", "es": "Napier — Gargantilla de eslabón pantera", "den": "Napier · 1980s", "des": "Napier · 1980s", "price": 125},
  {"id": "vb-n006", "cat": "necklaces", "img": "img/pieces/vb-n006.jpg", "en": "1980s Green Enamel & Rhinestone Statement Choker", "es": "Gargantilla statement con esmalte verde y cristales, años 80", "den": "1980s", "des": "1980s", "price": 325},
  {"id": "vb-n007", "cat": "necklaces", "img": "img/pieces/vb-n007.jpg", "en": "Joan Rivers Double Strand Faux Pearl Necklace, Emerald Glass Clasp", "es": "Joan Rivers — Collar de doble hilo de perlas de imitación con broche esmeralda", "den": "Joan Rivers · 1990s", "des": "Joan Rivers · 1990s", "price": 185},
  {"id": "vb-n008", "cat": "necklaces", "img": "img/pieces/vb-n008.jpg", "en": "1980s Pavé Ribbed Link Necklace", "es": "Collar de eslabones acanalados con pavé, años 80", "den": "1980s", "des": "1980s", "price": 285},
  {"id": "vb-s001", "cat": "necklaces", "img": "img/pieces/vb-s001.jpg", "en": "Givenchy Brushed Gold Collar Necklace & Clip Earrings Demi-Parure", "es": "Givenchy — Demi-parure de collar y aretes de clip, dorado cepillado", "den": "Givenchy · 1980s", "des": "Givenchy · 1980s", "price": 375},
  {"id": "vb-s002", "cat": "necklaces", "img": "img/pieces/vb-s002.jpg", "en": "Elizabeth Taylor for Avon “Taylored Style” Cabochon Pendant Necklace & Earrings", "es": "Elizabeth Taylor for Avon — Collar con dije de cabujón y aretes “Taylored Style”", "den": "Elizabeth Taylor · 1990s", "des": "Elizabeth Taylor · 1990s", "price": 525},
  {"id": "vb-s003", "cat": "necklaces", "img": "img/pieces/vb-s003.jpg", "en": "Monet Omega Tubogas Collar & Cobalt Blue Cabochon Earrings Set", "es": "Monet — Set de gargantilla Omega tubogas y aretes con cabujón azul cobalto", "den": "Monet · 1980s", "des": "Monet · 1980s", "price": 299},
  {"id": "vb-e001", "cat": "earrings", "img": "img/pieces/vb-e001.jpg", "en": "Donald Stannard Modernist Square Clip Earrings, Red & Black Enamel", "es": "Donald Stannard — Aretes de clip cuadrados modernistas, esmalte rojo y negro", "den": "Donald Stannard", "des": "Donald Stannard", "price": 145},
  {"id": "vb-e002", "cat": "earrings", "img": "img/pieces/vb-e002.jpg", "en": "Trifari Faux Mabe Pearl Florentine Button Clip Earrings", "es": "Trifari — Aretes de botón de clip con perla mabé de imitación y dorado florentino", "den": "Trifari · 1960s", "des": "Trifari · 1960s", "price": 145},
  {"id": "vb-e003", "cat": "earrings", "img": "img/pieces/vb-e003.jpg", "en": "Trifari Faux Pearl & Diamanté Swirl Clip Earrings", "es": "Trifari — Aretes de clip en espiral con perlas de imitación y diamanté", "den": "Trifari · 1950s", "des": "Trifari · 1950s", "price": 195},
  {"id": "vb-e004", "cat": "earrings", "img": "img/pieces/vb-e004.jpg", "en": "Ciner Faux Lapis Cabochon Clip Earrings with Chain Halo", "es": "Ciner — Aretes de clip con cabujón imitación lapislázuli y halo de cadena", "den": "Ciner", "des": "Ciner", "price": 155},
  {"id": "vb-e005", "cat": "earrings", "img": "img/pieces/vb-e005.jpg", "en": "1980s Textured Gold-Tone Statement Earrings, Ruby Red Cabochon", "es": "Aretes statement de los años 80 en dorado texturizado con cabujón rojo rubí", "den": "1980s", "des": "1980s", "price": 85},
  {"id": "vb-e006", "cat": "earrings", "img": "img/pieces/vb-e006.jpg", "en": "Kenneth Jay Lane Green Enamel & Crystal Clip Earrings", "es": "Kenneth Jay Lane — Aretes de clip con esmalte verde y cristales", "den": "Kenneth Jay Lane · 1980s", "des": "Kenneth Jay Lane · 1980s", "price": 185},
  {"id": "vb-e007", "cat": "earrings", "img": "img/pieces/vb-e007.jpg", "en": "Nolan Miller “Lara Camellia” Cream Lucite & Rhinestone Clip Earrings", "es": "Nolan Miller — Aretes de clip “Lara Camellia” de lucita crema y cristales", "den": "Nolan Miller · 1980s", "des": "Nolan Miller · 1980s", "price": 86},
  {"id": "vb-e008", "cat": "earrings", "img": "img/pieces/vb-e008.jpg", "en": "Kenneth Jay Lane Large Blue Rhinestone Clip Earrings", "es": "Kenneth Jay Lane — Aretes de clip grandes con cristales azules", "den": "Kenneth Jay Lane · 1980s", "des": "Kenneth Jay Lane · 1980s", "price": 155},
  {"id": "vb-e009", "cat": "earrings", "img": "img/pieces/vb-e009.jpg", "en": "Oscar de la Renta Gold-Plated Enamel Flower Earrings", "es": "Oscar de la Renta — Aretes de flor con baño de oro y esmalte", "den": "Oscar de la Renta · 1960s", "des": "Oscar de la Renta · 1960s", "price": 205},
  {"id": "vb-e010", "cat": "earrings", "img": "img/pieces/vb-e010.jpg", "en": "Kenneth Jay Lane for Avon “Regal Riches” Sunburst Clip Earrings", "es": "Kenneth Jay Lane for Avon — Aretes de clip sol “Regal Riches”", "den": "Kenneth Jay Lane · 1980s", "des": "Kenneth Jay Lane · 1980s", "price": 125},
  {"id": "vb-e011", "cat": "earrings", "img": "img/pieces/vb-e011.jpg", "en": "Ciner Gold-Tone Clip Earrings with Cream Swirl & Black Cabochon", "es": "Ciner — Aretes de clip dorados con espiral crema y cabujón negro", "den": "Ciner", "des": "Ciner", "price": 225},
  {"id": "vb-e012", "cat": "earrings", "img": "img/pieces/vb-e012.jpg", "en": "Givenchy 4G Logo Coin Stud Earrings", "es": "Givenchy — Aretes de botón tipo moneda con el logo 4G", "den": "Givenchy · 1980s", "des": "Givenchy · 1980s", "price": 280},
  {"id": "vb-e013", "cat": "earrings", "img": "img/pieces/vb-e013.jpg", "en": "Nolan Miller “Bordeaux” Red Crystal & Rhinestone Clip Earrings", "es": "Nolan Miller — Aretes de clip “Bordeaux” de cristal rojo y transparente", "den": "Nolan Miller · 1980s", "des": "Nolan Miller · 1980s", "price": 85},
  {"id": "vb-e014", "cat": "earrings", "img": "img/pieces/vb-e014.jpg", "en": "Joan Rivers Heart Drop Clip Earrings, Black & Clear Pavé", "es": "Joan Rivers — Aretes de clip con corazón colgante, pavé negro y transparente", "den": "Joan Rivers", "des": "Joan Rivers", "price": 120},
  {"id": "vb-e015", "cat": "earrings", "img": "img/pieces/vb-e015.jpg", "en": "Swarovski S.A.L. Crystal & Pale Pink Mabe Pearl Earrings", "es": "Swarovski — Aretes S.A.L. con cristales y perla mabé rosa pálido", "den": "Swarovski · 1980s", "des": "Swarovski · 1980s", "price": 80},
  {"id": "vb-e016", "cat": "earrings", "img": "img/pieces/vb-e016.jpg", "en": "Faux Pearl Cornucopia Clip Earrings", "es": "Aretes de clip cornucopia con perlas de imitación", "den": "Matte gold-tone, faux pearl cabochons", "des": "Tono dorado mate, cabujones de perla de imitación", "price": 84},
  {"id": "vb-e017", "cat": "earrings", "img": "img/pieces/vb-e017.jpg", "en": "Joan Rivers Fluted Square Domed Clip Earrings", "es": "Joan Rivers — Aretes de clip cuadrados, abombados y acanalados", "den": "Joan Rivers", "des": "Joan Rivers", "price": 70},
  {"id": "vb-e018", "cat": "earrings", "img": "img/pieces/vb-e018.jpg", "en": "Elizabeth Taylor Diamanté Wreath Bow Clip Earrings", "es": "Elizabeth Taylor — Aretes de clip corona con moño y cristales diamanté", "den": "Elizabeth Taylor · 1990s", "des": "Elizabeth Taylor · 1990s", "price": 80},
  {"id": "vb-e019", "cat": "earrings", "img": "img/pieces/vb-e019.jpg", "en": "1980s Rhinestone Door Knocker Clip Earrings", "es": "Aretes de clip tipo aldaba con cristales, años 80", "den": "1980s", "des": "1980s", "price": 55},
  {"id": "vb-e020", "cat": "earrings", "img": "img/pieces/vb-e020.jpg", "en": "Avon “Bold Scroll” Faux Carnelian Dangle Clip Earrings", "es": "Avon — Aretes colgantes de clip “Bold Scroll” con cornalina de imitación", "den": "Avon · 1990s", "des": "Avon · 1990s", "price": 125},
  {"id": "vb-e021", "cat": "earrings", "img": "img/pieces/vb-e021.jpg", "en": "St. John Textured Gold-Tone Pavé Door Knocker Clip Earrings", "es": "St. John — Aretes de clip tipo aldaba, dorado texturizado con pavé", "den": "St. John", "des": "St. John", "price": 185},
  {"id": "vb-e022", "cat": "earrings", "img": "img/pieces/vb-e022.jpg", "en": "Faux Pearl & Rhinestone Shell Earrings", "es": "Aretes de concha con perla de imitación y cristales", "den": "Gold-tone, faux pearl, rhinestones", "des": "Tono dorado, perla de imitación, cristales", "price": 155},
  {"id": "vb-e023", "cat": "earrings", "img": "img/pieces/vb-e023.jpg", "en": "Anne Klein Brown & Gold Statement Dangle Clip Earrings", "es": "Anne Klein — Aretes de clip colgantes statement, café y dorado", "den": "Anne Klein · 1990s", "des": "Anne Klein · 1990s", "price": 95},
  {"id": "vb-e024", "cat": "earrings", "img": "img/pieces/vb-e024.jpg", "en": "Robin Gold & Green Door Knocker Clip Earrings", "es": "Robin — Aretes de clip tipo aldaba, dorado y verde", "den": "Robin · 1990s", "des": "Robin · 1990s", "price": 95},
  {"id": "vb-e025", "cat": "earrings", "img": "img/pieces/vb-e025.jpg", "en": "1980s Gold-Tone Door Knocker Earrings", "es": "Aretes tipo aldaba en tono dorado, años 80", "den": "1980s", "des": "1980s", "price": 55},
  {"id": "vb-e026", "cat": "earrings", "img": "img/pieces/vb-e026.jpg", "en": "Kenneth Jay Lane Gold-Tone Double Hoop Clip Earrings", "es": "Kenneth Jay Lane — Aretes de clip de doble aro en tono dorado", "den": "Kenneth Jay Lane · 1980s", "des": "Kenneth Jay Lane · 1980s", "price": 75},
  {"id": "vb-e027", "cat": "earrings", "img": "img/pieces/vb-e027.jpg", "en": "Joan Rivers Animal Print Gold-Tone Clip Earrings", "es": "Joan Rivers — Aretes de clip dorados con estampado animal", "den": "Joan Rivers · 1990s", "des": "Joan Rivers · 1990s", "price": 70},
  {"id": "vb-e028", "cat": "earrings", "img": "img/pieces/vb-e028.jpg", "en": "Blanca Jeweled Swirl Statement Clip Earrings", "es": "Blanca — Aretes de clip statement en espiral con pedrería", "den": "Blanca · 1980s", "des": "Blanca · 1980s", "price": 155},
  {"id": "vb-e029", "cat": "earrings", "img": "img/pieces/vb-e029.jpg", "en": "1980s Jewel-Tone Rhinestone Clip Earrings", "es": "Aretes de clip con cristales en tonos joya, años 80", "den": "1980s", "des": "1980s", "price": 65},
  {"id": "vb-e030", "cat": "earrings", "img": "img/pieces/vb-e030.jpg", "en": "St. John Black Enamel & Rhinestone Oval Clip Earrings", "es": "St. John — Aretes de clip ovalados con esmalte negro y cristales", "den": "St. John · 1980s", "des": "St. John · 1980s", "price": 155},
  {"id": "vb-e031", "cat": "earrings", "img": "img/pieces/vb-e031.jpg", "en": "Kenneth Jay Lane Interchangeable Animal Print Earrings, 3 Pairs", "es": "Kenneth Jay Lane — Aretes intercambiables con estampado animal, 3 pares", "den": "Kenneth Jay Lane · 1980s", "des": "Kenneth Jay Lane · 1980s", "price": 125},
  {"id": "vb-b001", "cat": "bracelets", "img": "img/pieces/vb-b001.jpg", "en": "Swarovski Ribbed Crystal Hinged Bangle", "es": "Swarovski — Brazalete con bisagra acanalado con cristales", "den": "Swarovski", "des": "Swarovski", "price": 95},
  {"id": "vb-b002", "cat": "bracelets", "img": "img/pieces/vb-b002.jpg", "en": "Camrose & Kross Jacqueline Kennedy Crystal Rope Link Bracelet", "es": "Camrose & Kross — Pulsera de eslabón de cordón con cristales, colección Jacqueline Kennedy", "den": "Camrose & Kross", "des": "Camrose & Kross", "price": 165},
  {"id": "vb-b003", "cat": "bracelets", "img": "img/pieces/vb-b003.jpg", "en": "Kenneth Jay Lane Starfish Cabochon & Rhinestone Hinged Bangle", "es": "Kenneth Jay Lane — Brazalete con bisagra, cabujón y cristales en forma de estrella de mar", "den": "Kenneth Jay Lane · 1960s", "des": "Kenneth Jay Lane · 1960s", "price": 299},
  {"id": "vb-b004", "cat": "bracelets", "img": "img/pieces/vb-b004.jpg", "en": "Monet Chunky Interlinked Chain Bracelet", "es": "Monet — Pulsera de cadena gruesa entrelazada", "den": "Monet · 1980s", "des": "Monet · 1980s", "price": 95},
  {"id": "vb-b005", "cat": "bracelets", "img": "img/pieces/vb-b005.jpg", "en": "Swarovski Swan Logo Matte Gold-Tone Hinged Bangle", "es": "Swarovski — Brazalete con bisagra dorado mate con el logo del cisne", "den": "Swarovski · 1990s", "des": "Swarovski · 1990s", "price": 165},
  {"id": "vb-b006", "cat": "bracelets", "img": "img/pieces/vb-b006.jpg", "en": "Les Bernard Textured Gold-Tone Hinged Bangle", "es": "Les Bernard — Brazalete con bisagra, dorado texturizado", "den": "Les Bernard · 1980s", "des": "Les Bernard · 1980s", "price": 85},
  {"id": "vb-b007", "cat": "bracelets", "img": "img/pieces/vb-b007.jpg", "en": "Trifari Gold-Tone Rhinestone Bypass Clamper Bracelet", "es": "Trifari — Brazalete cruzado con bisagra en tono dorado y cristales", "den": "Trifari · 1980s", "des": "Trifari · 1980s", "price": 85},
  {"id": "vb-b008", "cat": "bracelets", "img": "img/pieces/vb-b008.jpg", "en": "Joan Rivers Classics Brown & Black Enamel Hinged Bangles, Set", "es": "Joan Rivers Classics — Brazaletes con bisagra esmaltados café y negro, set", "den": "Joan Rivers · 1990s", "des": "Joan Rivers · 1990s", "price": 150},
  {"id": "vb-b009", "cat": "bracelets", "img": "img/pieces/vb-b009.jpg", "en": "Joan Rivers Multicolor Enamel Hinged Bracelet Set", "es": "Joan Rivers — Set de pulseras con bisagra con esmalte multicolor", "den": "Joan Rivers · 1990s", "des": "Joan Rivers · 1990s", "price": 126},
  {"id": "vb-b010", "cat": "bracelets", "img": "img/pieces/vb-b010.jpg", "en": "Monet Brushed Gold Etched Bangle", "es": "Monet — Brazalete dorado cepillado y grabado", "den": "Monet · 1970s–1980s", "des": "Monet · 1970s–1980s", "price": 55},
  {"id": "vb-b011", "cat": "bracelets", "img": "img/pieces/vb-b011.jpg", "en": "1990s Brushed Gold Openwork Cuff", "es": "Brazalete abierto calado, dorado cepillado, años 90", "den": "1990s", "des": "1990s", "price": 65},
  {"id": "vb-br001", "cat": "brooches", "img": "img/pieces/vb-br001.jpg", "en": "Ivana Iridescent Faux Pearl Flower Brooch", "es": "Ivana — Broche de flor con perla de imitación iridiscente", "den": "Ivana", "des": "Ivana", "price": 155},
  {"id": "vb-br002", "cat": "brooches", "img": "img/pieces/vb-br002.jpg", "en": "St. John Hammered Gold-Tone Pavé Brooch", "es": "St. John — Broche martillado en tono dorado con pavé", "den": "St. John · 1980s", "des": "St. John · 1980s", "price": 199},
];

const T = {
  en: { all: 'All <em>pieces</em>', pieces: n => `${String(n).padStart(2, '0')} ${n === 1 ? 'piece' : 'pieces'}`, add: 'Add', added: 'Added', view: 'View larger',
        soon: 'New pieces arriving soon', soonSub: 'Write to us on WhatsApp and we’ll let you know first.' },
  es: { all: 'Todas las <em>piezas</em>', pieces: n => `${String(n).padStart(2, '0')} ${n === 1 ? 'pieza' : 'piezas'}`, add: 'Agregar', added: 'Agregado', view: 'Ver en grande',
        soon: 'Muy pronto llegan piezas nuevas', soonSub: 'Escríbenos por WhatsApp y te avisamos primero.' },
};

const filtersEl = document.querySelector('.cp-filters');
const gridEl = document.querySelector('.cp-grid');
const countEl = document.querySelector('.cp-count');
const titleEl = document.getElementById('cp-title');
const bagN = document.querySelector('.bag-n');
const bag = new Set();
let lang = 'en';
let current = new URLSearchParams(location.search).get('c') || 'all';
if (!CATS.some(c => c.id === current)) current = 'all';

const count = id => (id === 'all' ? PRODUCTS.length : PRODUCTS.filter(p => p.cat === id).length);

function renderFilters() {
  filtersEl.innerHTML = CATS.map(c => `
    <button role="tab" aria-selected="${c.id === current}" data-c="${c.id}">
      ${c[lang]}<sup>${count(c.id)}</sup>
    </button>`).join('');
}

function renderGrid() {
  const t = T[lang];
  const list = current === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.cat === current);
  const cat = CATS.find(c => c.id === current);
  titleEl.innerHTML = current === 'all' ? t.all : `<em>${cat[lang]}</em>`;
  countEl.textContent = t.pieces(list.length);
  document.title = `${current === 'all' ? (lang === 'es' ? 'Colección' : 'Collection') : cat[lang]} · Aram Taj`;

  if (!list.length) {
    gridEl.innerHTML = `<div class="cp-empty"><img src="img/aramtaj-isotipo.svg" alt=""><h2>${t.soon}</h2><p>${t.soonSub}</p>
      <a class="pill" href="https://wa.me/" target="_blank" rel="noopener">WhatsApp <i>+</i></a></div>`;
    return;
  }
  gridEl.innerHTML = list.map((p, i) => {
    const key = p.img + p.en, done = bag.has(key);
    return `
    <article class="cp-item" style="--d:${i * 70}ms">
      <div class="ph"><img src="${p.img}" alt="${p[lang]}" loading="lazy">
        <button class="zoom" data-i="${i}" aria-label="${t.view}: ${p[lang]}"></button>
        <button class="add${done ? ' done' : ''}" data-k="${key}">${done ? t.added : t.add} <i>${done ? '✓' : '+'}</i></button>
      </div>
      <div class="cp-item__cap">
        <h3>${p[lang]}</h3><span>${p.price ? 'US$ ' + p.price : (lang === 'es' ? 'Precio a consultar' : 'Price on request')}</span>
        <p>${lang === 'es' ? p.des : p.den}</p>
      </div>
    </article>`;
  }).join('');
  requestAnimationFrame(() => gridEl.querySelectorAll('.cp-item').forEach(el => el.classList.add('in')));
}

filtersEl.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || b.dataset.c === current) return;
  current = b.dataset.c;
  history.replaceState(null, '', current === 'all' ? 'shop.html' : `shop.html?c=${current}`);
  renderFilters();
  gridEl.classList.add('out');
  setTimeout(() => { gridEl.classList.remove('out'); renderGrid(); }, 220);
});

const priceText = p => (p.price ? 'US$ ' + p.price : (lang === 'es' ? 'Precio a consultar' : 'Price on request'));
const shown = () => (current === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.cat === current));

gridEl.addEventListener('click', e => {
  // la foto se abre en grande en La Loupe (loupe.js)
  const z = e.target.closest('.zoom');
  if (z && window.Loupe) {
    const list = shown();
    Loupe.open({
      index: Number(z.dataset.i),
      items: list.map(p => ({
        src: p.img,
        title: p[lang],
        cat: CATS.find(c => c.id === p.cat)?.[lang] || '',
        sub: lang === 'es' ? p.des : p.den,
        price: priceText(p),
      })),
      thumb: i => gridEl.querySelectorAll('.cp-item .ph img')[i],
    });
    return;
  }
  const b = e.target.closest('.add');
  if (!b) return;
  const k = b.dataset.k;
  bag.has(k) ? bag.delete(k) : bag.add(k);
  const done = bag.has(k);
  b.classList.toggle('done', done);
  b.innerHTML = `${done ? T[lang].added : T[lang].add} <i>${done ? '✓' : '+'}</i>`;
  bagN.textContent = bag.size ? ` · ${bag.size}` : '';
});

/* idioma: mismo sistema que la portada (data-es), comparte la elección guardada */
function applyLang(l) {
  lang = l;
  document.documentElement.lang = l;
  document.querySelectorAll('[data-es]').forEach(el => {
    if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
    el.innerHTML = l === 'es' ? el.dataset.es : el.dataset.en;
  });
  document.querySelectorAll('[data-es-attr]').forEach(el => {
    el.dataset.esAttr.split('|').forEach(pair => {
      const i = pair.indexOf(':'), name = pair.slice(0, i), es = pair.slice(i + 1);
      const key = 'en_' + name.replace(/-/g, '_');
      if (el.dataset[key] === undefined) el.dataset[key] = el.getAttribute(name) || '';
      el.setAttribute(name, l === 'es' ? es : el.dataset[key]);
    });
  });
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === l)));
  try { localStorage.setItem('lang', l); } catch (e) {}
  renderFilters();
  renderGrid();
}
document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => applyLang(b.dataset.l)));
let saved = 'en';
try { saved = localStorage.getItem('lang') || 'en'; } catch (e) {}
applyLang(saved);

// el filtro activo queda visible en la barra deslizable del celular
filtersEl.querySelector('[aria-selected="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
