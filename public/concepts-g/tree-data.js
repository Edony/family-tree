/* The family. Nothing here says where anyone is drawn: tree.js works that out.
   people:  id -> facts (img is a file in assets/photos; leave it out for initials)
   couples: a and b are partners (b may be null), m is the marriage, k their children */
window.FAMILY=(function(){
const people={
 arthur:{n:'Arthur Bennett',d:'1921–1998',img:'p-ggpa',bw:1,born:'4 February 1921, Canterbury',died:'11 October 1998, Canterbury',job:'Carpenter',bio:'Built the dresser that still stands in Eleanor’s kitchen.'},
 peggy:{n:'Peggy Bennett',full:'Margaret “Peggy” Bennett',nee:'née Ross',d:'1924–2011',img:'p-ggma',bw:1,born:'19 May 1924, Faversham',died:'2 March 2011, Canterbury',job:'Seamstress',bio:'Kept every letter she was ever sent, in a biscuit tin under the stairs.'},
 edmund:{n:'Edmund Clarke',d:'1919–1987',img:'p-ggpa2',bw:1,born:'30 August 1919, Whitstable',died:'17 January 1987, Whitstable',job:'Schoolmaster',bio:'Taught at the school on Oxford Street for thirty-one years.'},
 ada:{n:'Ada Clarke',nee:'née Hollis',d:'1922–2009',img:'v-woman',bw:1,born:'8 April 1922, Herne',died:'23 June 2009, Whitstable',job:'Kept house and a famous rose garden',bio:'Wrote the family recipe book. The lemon cake is on page 14.'},
 samuel:{n:'Samuel Haddad',d:'b. 1947',img:'p-grandpa2',born:'12 November 1947, Beirut',job:'Retired engineer',bio:'Came to Kent in 1971 and stayed for Ruth.'},
 ruth:{n:'Ruth Haddad',nee:'née Bennett',d:'1953–2020',img:'p-grandma2',bw:1,born:'6 July 1953, Canterbury',died:'9 February 2020, Ashford',job:'Nurse',bio:'Carried the trowel to the allotment, both ways.'},
 thomas:{n:'Thomas Bennett',d:'b. 1949',img:'p-grandpa',born:'27 January 1949, Canterbury',job:'Retired joiner',bio:'Still writes the stories behind the old photographs, one a week.'},
 eleanor:{n:'Eleanor Bennett',nee:'née Clarke',d:'b. 1951',img:'p-grandma',born:'2 June 1951, Whitstable',job:'Retired primary teacher',bio:'Sealed a letter for all the grandchildren, to open on Christmas Eve.'},
 leila:{n:'Leila Haddad',d:'b. 1980',img:'p-cousin',born:'15 October 1980, Ashford',job:'Librarian',bio:'Has tagged more photographs than anyone else in the family.'},
 clara:{n:'Clara Bennett',nee:'née Moreau',d:'b. 1982',img:'p-mother',born:'6 May 1982, Lyon',job:'Translator',bio:'Keeper of the archive. Started the tree in 2024 with a shoebox of Peggy’s photographs.'},
 daniel:{n:'Daniel Bennett',d:'b. 1979',img:'p-father',born:'3 March 1979, Canterbury',job:'Architect',bio:'The third shepherd, 1990.'},
 hannah:{n:'Hannah Tran',nee:'née Bennett',d:'b. 1984',img:'p-aunt',born:'18 September 1984, Canterbury',job:'Paediatric nurse',bio:'Cooks Sunday lunch and takes the photographs of it.'},
 minh:{n:'Minh Tran',d:'b. 1983',img:'p-uncle',born:'1 February 1983, Hanoi',job:'Sound engineer',bio:'Digitised every cassette of Peggy singing.'},
 lucy:{n:'Lucy Bennett',d:'b. 2013',img:'p-girl',born:'9 April 2013, Canterbury',bio:'Has a letter from Grandpa Thomas, to open when she turns 18.'},
 oliver:{n:'Oliver Bennett',d:'b. 2016',img:'p-boy',born:'22 July 2016, Canterbury',bio:'Gardener. Three courgettes in 2021.'},
 rose:{n:'Rose Bennett',d:'b. 2023',img:'p-baby',born:'14 March 2023, Canterbury',bio:'Youngest Bennett. A letter from Clara opens on her sixth birthday.'},
 theo:{n:'Theo Tran',d:'b. 2011',img:'p-boy2',born:'30 May 2011, Maidstone',bio:'Eldest of the fourth generation.'},
 mia:{n:'Mia Tran',d:'b. 2019',img:'p-girl2',born:'2 December 2019, Maidstone',bio:'Turns seven tomorrow.'},
 noah:{n:'Noah Tran',d:'b. 2024',img:'p-baby2',born:'11 August 2024, Maidstone',bio:'Joined the family last summer.'}
};
const couples=[
 {a:'arthur',b:'peggy',m:'14 June 1946',k:['ruth','thomas']},
 {a:'edmund',b:'ada',m:'1948',k:['eleanor']},
 {a:'samuel',b:'ruth',m:'1975',k:['leila']},
 {a:'thomas',b:'eleanor',m:'21 September 1974',k:['daniel','hannah']},
 {a:'clara',b:'daniel',m:'2012',k:['lucy','oliver','rose']},
 {a:'hannah',b:'minh',m:'2010',k:['theo','mia','noah']}
];
const memories={
 clara:[['porch-family','Clara meets the family','2011'],['mother-baby','Lucy is born','2013'],['beach-family','Wellfleet','2024']],
 daniel:[['v-couple-baby','Daniel is born','1979'],['v-woman-children','With Eleanor and Hannah','1985'],['father-son-beach','Wellfleet','2024']],
 thomas:[['v-wedding-car','Thomas & Eleanor marry','1974'],['grandpa-girl','Lucy & Grandpa Thomas','2019'],['dad-baby','Rose is born','2023']],
 eleanor:[['v-wedding-car','Thomas & Eleanor marry','1974'],['garden-walk','Eleanor’s 75th','2026'],['grandma-hug','Eleanor’s 75th','2026']],
 arthur:[['v-wedding-dance','Arthur & Peggy marry','1946'],['v-family-trees','Summer at Aunt Lou’s','1952'],['v-man-girl','Arthur and little Ruth','1958']],
 peggy:[['v-wedding-dance','Arthur & Peggy marry','1946'],['v-family-trees','Summer at Aunt Lou’s','1952'],['v-two-boys','The new sofa','1956']],
 ruth:[['v-man-girl','Arthur and little Ruth','1958'],['v-couple','Summer in Gloucester','1988']],
 edmund:[['v-man-child','Grandad Edmund','1961']],
 hannah:[['v-woman-children','With Eleanor and Daniel','1985'],['dinner','Sunday lunch','2026']],
 lucy:[['mother-baby','Lucy is born','2013'],['grandpa-girl','Lucy & Grandpa Thomas','2019']],
 oliver:[['mom-child','Oliver arrives','2016'],['boy-garden','First vegetable patch','2021'],['father-son-beach','Wellfleet','2024']],
 rose:[['dad-baby','Rose is born','2023']],
 mia:[['grandma-hug','Eleanor’s 75th','2026']]
};
const letters={clara:['To Rose','Opens 14 March 2029 · her 6th birthday'],rose:['From Clara','Opens 14 March 2029 · your 6th birthday'],daniel:['To Oliver','Opens 2 September 2027'],oliver:['From Daniel','Opens 2 September 2027'],thomas:['To Lucy','Opens 9 April 2031 · when she turns 18'],lucy:['From Thomas','Opens 9 April 2031 · when you turn 18'],eleanor:['To all the grandchildren','Opens 24 December 2026 · in 23 days'],peggy:['To her great-grandchildren','Written 2009 · opened 2013']};
return {people,couples,memories,letters,me:'clara'};
})();
