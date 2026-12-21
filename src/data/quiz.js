// Topic-wise MCQ quiz bank.
// Har question: question, options (4), answer (sahi option ka index),
// explanation Hinglish me — galat jawab par bhi seekhne ko mile.

export const QUIZZES = [
  {
    subject: 'DSA',
    questions: [
      {
        question: 'Recursion me base case ka kya kaam hai?',
        options: [
          'Function ko tez karna',
          'Recursion ko rokna',
          'Memory badhana',
          'Loop chalana',
        ],
        answer: 1,
        explanation:
          'Base case recursion ko rokta hai. Ye na ho to function khud ko bulata rahega aur stack overflow ho jayega.',
      },
      {
        question: 'Stack kaun se principle par kaam karta hai?',
        options: ['FIFO', 'LIFO', 'Random access', 'Priority'],
        answer: 1,
        explanation:
          'Stack LIFO hai — Last In, First Out. Plateon ke dher jaisa, upar wali plate pehle uthti hai.',
      },
      {
        question: 'Merge sort ki time complexity kya hai?',
        options: ['O(n)', 'O(n^2)', 'O(n log n)', 'O(log n)'],
        answer: 2,
        explanation:
          'Merge sort har case me O(n log n) hai. Badle me use O(n) extra space chahiye hoti hai.',
      },
      {
        question: 'Linked list me kisi element ko index se dhundhne me kitna time lagta hai?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
        answer: 2,
        explanation:
          'Linked list me random access nahi hota. Shuru se ek-ek node chalna padta hai, isliye O(n).',
      },
      {
        question: 'BFS traversal me kaunsi data structure use hoti hai?',
        options: ['Stack', 'Queue', 'Heap', 'HashMap'],
        answer: 1,
        explanation:
          'BFS level-by-level jata hai, isliye queue (FIFO) use hoti hai. DFS me stack use hota hai.',
      },
    ],
  },
  {
    subject: 'DBMS',
    questions: [
      {
        question: '3NF me kaunsi dependency khatm hoti hai?',
        options: [
          'Partial dependency',
          'Transitive dependency',
          'Multivalued dependency',
          'Join dependency',
        ],
        answer: 1,
        explanation:
          '3NF transitive dependency hatata hai — non-key attribute kisi dusre non-key attribute par depend nahi karna chahiye.',
      },
      {
        question: 'LEFT JOIN me match na milne par right table ke columns me kya aata hai?',
        options: ['0', 'Empty string', 'NULL', 'Row hi nahi aati'],
        answer: 2,
        explanation:
          'LEFT JOIN left table ki saari rows deta hai. Match na mile to right side NULL se bhar jata hai.',
      },
      {
        question: 'Primary key ki sabse badi pehchan kya hai?',
        options: [
          'Duplicate ho sakti hai',
          'NULL ho sakti hai',
          'Unique aur NOT NULL hoti hai',
          'Sirf number hoti hai',
        ],
        answer: 2,
        explanation:
          'Primary key har row ko uniquely pehchanti hai, isliye duplicate aur NULL dono allowed nahi hain.',
      },
      {
        question: 'ACID me "A" ka matlab kya hai?',
        options: ['Availability', 'Atomicity', 'Accuracy', 'Authentication'],
        answer: 1,
        explanation:
          'Atomicity matlab transaction ya to poora hoga ya bilkul nahi — aadha kaam nahi chalega, jaise bank transfer.',
      },
      {
        question: 'Index banane se kya fayda hota hai?',
        options: [
          'Insert tez hota hai',
          'Search/select tez hota hai',
          'Storage kam lagta hai',
          'Table chhoti ho jati hai',
        ],
        answer: 1,
        explanation:
          'Index kitab ke index page jaisa hai — dhundhna tez ho jata hai, lekin insert/update thoda slow aur extra space lagta hai.',
      },
    ],
  },
  {
    subject: 'Operating System',
    questions: [
      {
        question: 'Deadlock ki chaar sharton me kaunsi shamil nahi hai?',
        options: [
          'Mutual exclusion',
          'Circular wait',
          'Preemption allowed hona',
          'Hold and wait',
        ],
        answer: 2,
        explanation:
          'Deadlock ke liye NO preemption chahiye. Agar resource zabardasti chheen sakte ho to deadlock hoga hi nahi.',
      },
      {
        question: 'Page fault kab hota hai?',
        options: [
          'Page RAM me mil jaye',
          'Page RAM me na mile',
          'CPU band ho jaye',
          'Disk full ho jaye',
        ],
        answer: 1,
        explanation:
          'Jis page ki zaroorat hai wo RAM me nahi hai to page fault hota hai, OS use disk se load karta hai.',
      },
      {
        question: 'Banker\'s Algorithm kis kaam aata hai?',
        options: [
          'Deadlock detection',
          'Deadlock avoidance',
          'Memory allocation',
          'CPU scheduling',
        ],
        answer: 1,
        explanation:
          'Banker\'s Algorithm safe state check karke resource deta hai — ye deadlock avoidance hai, detection nahi.',
      },
      {
        question: 'TLB ka kaam kya hai?',
        options: [
          'Page table lookup ko cache karke tez karna',
          'Disk ko tez karna',
          'Process banana',
          'File save karna',
        ],
        answer: 0,
        explanation:
          'TLB recent page-table entries cache rakhta hai, taaki har baar RAM me page table na dekhna pade.',
      },
      {
        question: 'Thrashing kise kehte hain?',
        options: [
          'CPU ka garam hona',
          'Page faults itne zyada ki asal kaam ruk jaye',
          'Disk ka kharab hona',
          'Process ka khatm hona',
        ],
        answer: 1,
        explanation:
          'Jab system page lane-lejane me hi busy rahe aur asal kaam na ho, use thrashing kehte hain.',
      },
    ],
  },
  {
    subject: 'Machine Learning',
    questions: [
      {
        question: 'Training accuracy 99% aur test accuracy 60% hai. Problem kya hai?',
        options: ['Underfitting', 'Overfitting', 'Data kam hai hi nahi', 'Model perfect hai'],
        answer: 1,
        explanation:
          'Ye classic overfitting hai — model ne training data ratta maar liya, naye data par fail ho raha hai.',
      },
      {
        question: 'Gradient descent me learning rate bahut bada ho to kya hoga?',
        options: [
          'Model jaldi seekhega hamesha',
          'Loss overshoot karke diverge ho sakta hai',
          'Kuch nahi hoga',
          'Data badh jayega',
        ],
        answer: 1,
        explanation:
          'Bada kadam minimum ko paar kar jata hai. Loss kam hone ke bajaye badhne lagta hai — divergence.',
      },
      {
        question: 'Regularization ka main kaam kya hai?',
        options: [
          'Model ko bada karna',
          'Overfitting kam karna',
          'Data saaf karna',
          'Speed badhana',
        ],
        answer: 1,
        explanation:
          'L1/L2 regularization bade weights par penalty lagata hai, model simple rehta hai aur overfitting kam hota hai.',
      },
      {
        question: 'Cross-validation kyun karte hain?',
        options: [
          'Data badhane ke liye',
          'Model ki asli performance ka bharosemand andaaza lene ke liye',
          'Training tez karne ke liye',
          'Graph banane ke liye',
        ],
        answer: 1,
        explanation:
          'Data ko kai hisso me baant kar baari-baari test karte hain, taaki ek lucky split par bharosa na karna pade.',
      },
      {
        question: 'Classification aur regression me farak kya hai?',
        options: [
          'Classification number deta hai, regression category',
          'Classification category deta hai, regression number',
          'Dono ek hi hain',
          'Regression sirf image par chalta hai',
        ],
        answer: 1,
        explanation:
          'Spam hai ya nahi = classification. Ghar ki keemat kitni hogi = regression.',
      },
    ],
  },
];
