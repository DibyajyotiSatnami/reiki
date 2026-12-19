/*
  Courses. Every page that lists courses reads this file.
  To add a course: copy one block, give it a new id, and put its picture in images/courses/.
    category   "reiki", "special" or "numerology" (used by the filter on the Courses page)
    featured   true = also shown on the Home page
    fee, nextBatch   optional: add e.g.  fee: "₹3,000",  nextBatch: "12 January 2027"  and they appear on the page
    levels     optional list of { title, topics: [...] }
    description  optional HTML
*/
window.COURSES = [
 {
  "id": "reiki-workshop",
  "title": "Reiki Workshop",
  "subtitle": "Reiki Level 1, Level 2 and Level 3A",
  "category": "reiki",
  "mode": "Seminar in Jorhat",
  "featured": true,
  "image": "images/courses/reiki-workshop.jpg",
  "summary": "Learn Usui Reiki from the first attunement to the Master symbol, with attunements given by the Grandmaster.",
  "highlights": [
   "Attunement at every level, by the Grandmaster",
   "Self-healing, healing others and distance healing",
   "Chakras, aura, crystals and Reiki grids",
   "Practical tips, techniques and meditation"
  ],
  "description": "<p>Reiki is a pseudoscience as per scholarly texts which proves to be an excellent cure even for critical diseases incorporating positive methodology for energy healing.</p>\n<p>It is an alternative energy healing method which in turn helps in increasing the longevity of healthy people. The essence of divinely energy of Reiki helps an individual to get rid of the world of negativity and proves to be an obstruction to the obstacles of life.</p>\n<p>By incorporating Reiki in his/her daily routine, one can get the benefits of physical fitness alongwith the way forward to maintain mental health as well as spiritual backbone of life. The technique itself indulges practices wherein a person can build up the base for faith and morality.</p>\n<p>The vision of the organisation is to disseminate knowledge about Reiki methodology with hand to hand consideration of extensive discussions and experiences of individuals who recipients of the benefits of the technique so far.</p>\n<p>Furthermore, the organisation will try at it’s best to cater the needs of the enthusiastic minds with the purpose of spreading the light of knowledge and consciousness.</p>",
  "levels": [
   {
    "title": "Reiki Level 1",
    "topics": [
     "What is Reiki",
     "History of Reiki",
     "Principle of Reiki",
     "Attunement (by Grandmaster)",
     "Self Healing process",
     "Healing others",
     "Ethics of Healers",
     "About seven Charkas",
     "Energy ball",
     "About Aura",
     "How to check Aura color",
     "24 Position of self-healing",
     "Touch Reiki",
     "About Crystal and their benefits"
    ]
   },
   {
    "title": "Reiki Level 2",
    "topics": [
     "Reiki first level Revision",
     "Three Symbols of Reiki",
     "How to use and connect this Symbol",
     "Attunement (by Grandmaster)",
     "About Aura's cleaning process",
     "Wish Box",
     "Distance Healing Process and how to connect",
     "Self healing and others healing",
     "Group Healing",
     "Few tips and Techniques",
     "Special meditation"
    ]
   },
   {
    "title": "Reiki Level 3A",
    "topics": [
     "Revision of level 1 and level 2",
     "Meditation",
     "4th symbol of Reiki and how to use",
     "Attunement (by Grandmaster)",
     "Master Symbol use",
     "Self Healing Process",
     "Third Eye Opening Techniques",
     "Psychic Attack and Removal of Black Magic",
     "Psychic Surgery",
     "About Crystals in Details",
     "Reiki Grid Setting up and how to manifest it for your goals",
     "Few Tips and Techniques"
    ]
   }
  ]
 },
 {
  "id": "reiki-master",
  "title": "Reiki Master",
  "subtitle": "Master-level training and attunement",
  "category": "reiki",
  "mode": "Seminar in Jorhat",
  "featured": true,
  "image": "images/courses/reiki-master.jpg",
  "summary": "For students who have finished Reiki Level 1, 2 and 3A and want to go deeper and teach Reiki.",
  "highlights": [
   "For students who have completed Level 3A",
   "Master attunement",
   "Ask us for the full syllabus and next batch dates"
  ],
  "description": "",
  "levels": []
 },
 {
  "id": "reiki-grand-master",
  "title": "Reiki Grand Master",
  "subtitle": "Grand Master training and attunement",
  "category": "reiki",
  "mode": "Seminar in Jorhat",
  "featured": true,
  "image": "images/courses/reiki-grand-master.jpg",
  "summary": "The highest level of our Reiki training, for Reiki Masters.",
  "highlights": [
   "For Reiki Masters",
   "Grand Master attunement",
   "Ask us for the full syllabus and next batch dates"
  ],
  "description": "",
  "levels": []
 },
 {
  "id": "angel-reiki",
  "title": "Angel Reiki",
  "subtitle": "Healing with angel energy and angel numbers",
  "category": "special",
  "mode": "Seminar in Jorhat",
  "featured": true,
  "image": "images/courses/angel-reiki.jpg",
  "summary": "Work with angel energy, angel prayers and angel numbers in your daily life.",
  "highlights": [
   "Angel energy and prayers",
   "Using angel numbers",
   "Ask us for the full syllabus and next batch dates"
  ],
  "description": "",
  "levels": []
 },
 {
  "id": "money-reiki",
  "title": "Money Reiki",
  "subtitle": "Reiki with intention for abundance",
  "category": "special",
  "mode": "Seminar in Jorhat",
  "featured": true,
  "image": "images/courses/money-reiki.jpg",
  "summary": "Use Reiki with clear intention for abundance and your finances.",
  "highlights": [
   "Reiki for abundance and finances",
   "Ask us for the full syllabus and next batch dates"
  ],
  "description": "",
  "levels": []
 },
 {
  "id": "numerology",
  "title": "Numerology Course",
  "subtitle": "Micro numerology",
  "category": "numerology",
  "mode": "Seminar in Jorhat",
  "featured": true,
  "image": "images/courses/numerology.jpg",
  "summary": "Learn how numbers are assigned to you through your birth date and the spelling of your name, and how to use them.",
  "highlights": [
   "Your numbers from birth date and name",
   "Planning and goal-setting with numerology",
   "Boosting your energy using numbers",
   "Taught in seminars in Jorhat"
  ],
  "description": "<h2>Benefits of numerology</h2><p>The greatest benefit of numerology is the gift of insight. To be forewarned is to be forearmed, and numerology provides the road map for your life so you have an idea of where you’re going and what to expect along the way.</p><p>If you decided to take a road trip to an unfamiliar destination, wouldn’t you prefer to consult a map to see where you’re going and check the driving conditions before you hit the road?</p><p>Numerology is a tool that can help you to find your destination and to arrive there safely, too.In addition, numerology uncovers your potential and shows you what you have the ability to achieve. It helps with goal‑setting and planning your future and it gives you reassurance that you’re on the right path.</p><p>Another advantage is that it enables you to prepare for potential challenges and to grasp the opportunities coming your way.</p><h2>How can numerology improve your life?</h2><p>Numerology gives your life meaning. It takes it from being a “random event” to a pre-planned blueprint of opportunity and potential. It offers direction and added insight into what’s around the corner, and it uncovers your destiny and life purpose. It also provides a deeper understanding of others and the world around you. How can than not improve your life?</p><h2>How to Boost Your Energy using numbers</h2><p>Sometimes we need to strengthen or change our energy. This is really easy to do. Just add the number into your surroundings. Here are some examples: Do you need more money?</p><p>Try writing 8 on a small piece of paper and slip it into your purse or wallet. You can also place an 8 in the area of your home where you pay your bills or manage your money. You are drawing the energy of financial increase and freedom to those areas.</p>",
  "levels": []
 }
];
