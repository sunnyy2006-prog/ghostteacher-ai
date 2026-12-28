// ConceptAI knowledge base (built-in topic library).
// Har topic ke teen level hain:
//  - simple:    "Bacche jaisa samjhao" (real-life analogy ke saath)
//  - exam:      exam-ready points (array)
//  - interview: deep explanation + follow-up soch
// keywords se chat matching hoti hai (see App.jsx -> findTopic).

export const TOPICS = [
  {
    id: 'recursion',
    title: 'Recursion',
    subject: 'DSA',
    keywords: ['recursion', 'recursive', 'base case', 'factorial'],
    analogy:
      'Jaise do sheeshe aamne-saamne rakh do to ek ke andar ek, ek ke andar ek dikhta rehta hai. Recursion me function khud ko hi chhoti problem ke saath bulata hai.',
    simple:
      'Recursion matlab ek badi problem ko tod kar usi type ki chhoti problem bana lena. Function khud ko baar-baar bulata hai, aur ek "base case" par ruk jata hai. Base case nahi hoga to function hamesha chalta rahega aur stack overflow ho jayega.',
    exam: [
      'Recursion: function calls itself with a smaller input.',
      'Two parts are compulsory: base case (stopping condition) and recursive case.',
      'Each call is stored on the call stack; too many calls cause stack overflow.',
      'Classic examples: factorial, Fibonacci, Tower of Hanoi, tree traversal.',
      'Time complexity depends on the recurrence relation, e.g. T(n) = T(n-1) + O(1) gives O(n).',
    ],
    interview:
      'Interview me ye bolo: recursion tree/graph problems me natural lagta hai kyunki structure khud recursive hota hai. Tail recursion ko compiler loop me badal sakta hai. Har recursive solution ko explicit stack se iterative bhi banaya ja sakta hai — trade-off readability vs stack memory ka hai. Follow-up ke liye ready raho: "Fibonacci recursion slow kyun hai?" (overlapping subproblems, isliye memoization/DP).',
    code: `int factorial(int n) {
  if (n == 0) return 1;          // base case
  return n * factorial(n - 1);   // recursive case
}`,
  },
  {
    id: 'linked-list',
    title: 'Linked List',
    subject: 'DSA',
    keywords: ['linked list', 'linkedlist', 'node', 'singly', 'doubly'],
    analogy:
      'Train ke dabbe samjho — har dabba agle dabbe se juda hai. Beech me dabba jodna ho to sirf coupling badalni padti hai, poori train shift nahi karni padti.',
    simple:
      'Linked list me data chhote-chhote nodes me rakha hota hai. Har node me value aur agle node ka address (pointer) hota hai. Array ki tarah memory me ek saath nahi hote, isliye beech me insert/delete asaan hai, lekin kisi element tak pahuchne ke liye shuru se chalna padta hai.',
    exam: [
      'Node = data + pointer to next node. Head points to the first node.',
      'Insert/delete at a known position: O(1). Search/access by index: O(n).',
      'Types: singly, doubly (prev + next pointer), circular.',
      'No fixed size and no contiguous memory needed, unlike arrays.',
      'Applications: undo feature, playlist, polynomial representation, adjacency list.',
    ],
    interview:
      'Array vs linked list ka classic sawal hai: array me random access O(1) aur cache-friendly hota hai, linked list me insert/delete sasta hai lekin pointer ki extra memory aur poor cache locality hoti hai. Follow-up: "Cycle kaise detect karoge?" — Floyd tortoise-hare algorithm, slow aur fast pointer.',
    code: `struct Node {
  int data;
  Node* next;   // agle node ka address
};`,
  },
  {
    id: 'stack-queue',
    title: 'Stack & Queue',
    subject: 'DSA',
    keywords: ['stack', 'queue', 'lifo', 'fifo', 'push', 'pop'],
    analogy:
      'Stack = plateon ka dher, jo plate sabse upar rakhi wahi pehle uthegi. Queue = ticket ki line, jo pehle aaya wahi pehle jayega.',
    simple:
      'Stack LIFO par chalta hai — Last In, First Out. Queue FIFO par — First In, First Out. Stack me push/pop ek hi side (top) se hota hai, queue me enqueue peeche se aur dequeue aage se hota hai.',
    exam: [
      'Stack: LIFO. Operations push, pop, peek — all O(1).',
      'Queue: FIFO. Operations enqueue (rear), dequeue (front) — O(1) with proper implementation.',
      'Stack applications: undo, bracket matching, function call stack, expression evaluation.',
      'Queue applications: printer jobs, BFS traversal, CPU scheduling.',
      'Circular queue wastage of space in a linear array queue ko solve karta hai.',
    ],
    interview:
      'Interview me aksar puchte hain: "Queue ko do stacks se banao" ya "Stack ko do queues se". Trick ye hai ki ek operation ko mehenga (O(n)) aur dusre ko sasta (O(1)) rakha jata hai. BFS me queue aur DFS me stack kyun use hota hai, ye bhi samjha kar bolo.',
    code: `stack.push(10);  // top par rakho
stack.pop();     // top se uthao

queue.enqueue(10); // line ke peeche khada karo
queue.dequeue();   // line ke aage se nikalo`,
  },
  {
    id: 'sorting',
    title: 'Sorting Algorithms',
    subject: 'DSA',
    keywords: ['sorting', 'sort', 'bubble', 'merge sort', 'quick sort', 'quicksort'],
    analogy:
      'Class ke bachcho ko height ke hisaab se line me khada karna hi sorting hai. Bubble sort me do-do bachche compare karke jagah badalte hain, merge sort me class ko aadha-aadha baant kar sort karke jodte hain.',
    simple:
      'Sorting matlab data ko order me lagana — chhote se bada ya bade se chhota. Bubble sort simple hai lekin slow (O(n^2)). Merge sort aur quick sort divide-and-conquer use karte hain, isliye tez hain (O(n log n)).',
    exam: [
      'Bubble/Selection/Insertion sort: O(n^2) average, simple to implement.',
      'Merge sort: O(n log n) always, stable, but needs O(n) extra space.',
      'Quick sort: O(n log n) average, O(n^2) worst case, in-place, not stable.',
      'Stable sort = equal elements ka original order bana rehta hai.',
      'Comparison-based sorting ki lower bound O(n log n) hai.',
    ],
    interview:
      'Interview me "kaunsi sorting kab use karoge" puchte hain: chhota/nearly-sorted data ho to insertion sort, stability chahiye to merge sort, memory kam ho to quick sort/heap sort. Java ka Arrays.sort primitive par dual-pivot quicksort aur objects par TimSort use karta hai — ye bolna impression banata hai.',
    code: `// Merge sort ka core idea
mergeSort(arr):
  if size <= 1: return arr
  left  = mergeSort(first half)
  right = mergeSort(second half)
  return merge(left, right)  // dono sorted hisso ko jodo`,
  },
  {
    id: 'normalization',
    title: 'Normalization (DBMS)',
    subject: 'DBMS',
    keywords: ['normalization', 'normal form', '1nf', '2nf', '3nf', 'bcnf'],
    analogy:
      'Ek hi almari me kapde, kitabein aur khana ghusa doge to sab gadbad hoga. Normalization matlab har cheez ko uski sahi almari (table) me rakhna taaki duplicate aur gadbad na ho.',
    simple:
      'Normalization database table ko is tarah todne ka process hai ki data repeat na ho aur update karne me galti na ho. 1NF me har cell me ek hi value, 2NF me partial dependency khatm, 3NF me transitive dependency khatm hoti hai.',
    exam: [
      'Goal: reduce redundancy and avoid insert/update/delete anomalies.',
      '1NF: atomic values, no repeating groups.',
      '2NF: 1NF + no partial dependency on a composite key.',
      '3NF: 2NF + no transitive dependency (non-key attribute dusre non-key par depend na kare).',
      'BCNF is a stricter version of 3NF; har determinant candidate key hona chahiye.',
    ],
    interview:
      'Interview me practical baat bolo: zyada normalization se joins badh jate hain aur query slow hoti hai, isliye real projects me kabhi-kabhi jaan-boojh kar denormalization karte hain (jaise analytics/reporting tables me). Trade-off samjhna hi senior-level soch hai.',
    code: `-- Buri design: ek hi table me sab kuch
Orders(order_id, customer_name, customer_city, product, price)

-- 3NF design: customer alag table me
Customers(customer_id, name, city)
Orders(order_id, customer_id, product, price)`,
  },
  {
    id: 'sql-joins',
    title: 'SQL Joins',
    subject: 'DBMS',
    keywords: ['join', 'joins', 'inner join', 'left join', 'sql'],
    analogy:
      'Do class registers samjho — ek me naam aur roll number, dusre me roll number aur marks. Join matlab roll number mila kar dono ki jaankari ek saath dekhna.',
    simple:
      'Join do tables ko ek common column se jodta hai. INNER JOIN sirf matching rows deta hai. LEFT JOIN left table ki saari rows deta hai, match na mile to NULL bhar deta hai. RIGHT aur FULL JOIN isi ka ulta/combination hai.',
    exam: [
      'INNER JOIN: only rows matching in both tables.',
      'LEFT JOIN: all rows from left table + matched rows from right (NULL if no match).',
      'RIGHT JOIN: all rows from right table + matched rows from left.',
      'FULL OUTER JOIN: all rows from both, NULL where unmatched.',
      'Self join: table ko khud se join karna, e.g. employee aur uska manager.',
    ],
    interview:
      'Interview me ek query likhwa kar dekhte hain, jaise "wo customers dikhao jinhone kabhi order nahi kiya" — LEFT JOIN + WHERE right.id IS NULL. Index join column par ho to join tez hota hai, ye point bhi bolo.',
    code: `SELECT c.name, o.amount
FROM Customers c
LEFT JOIN Orders o ON o.customer_id = c.id;`,
  },
  {
    id: 'deadlock',
    title: 'Deadlock (OS)',
    subject: 'Operating System',
    keywords: ['deadlock', 'banker', 'circular wait', 'resource'],
    analogy:
      'Sankri gali me do gaadiyan aamne-saamne phas gayi — dono aage badhna chahte hain, dono peeche hatne ko taiyaar nahi. Yahi deadlock hai.',
    simple:
      'Deadlock tab hota hai jab do ya zyada process ek dusre ke resource ka intezaar karte rahen aur koi aage na badhe. Iske liye chaar shartein ek saath chahiye: mutual exclusion, hold and wait, no preemption, aur circular wait.',
    exam: [
      'Four necessary conditions (Coffman): mutual exclusion, hold & wait, no preemption, circular wait.',
      'Prevention: in chaar me se kisi ek shart ko tod do.',
      'Avoidance: Banker\'s Algorithm — safe state check karke hi resource do.',
      'Detection & recovery: wait-for graph me cycle dhundho, phir process kill/preempt karo.',
      'Resource Allocation Graph me cycle deadlock ka signal hai (single instance case me).',
    ],
    interview:
      'Real-life example do: do threads, do locks, ulta order me lock liya — deadlock. Solution: hamesha ek fixed order me locks lo. Banker\'s algorithm practical me kam use hota hai kyunki future demand pehle se pata nahi hoti — ye bolna depth dikhata hai.',
    code: `// Thread 1          // Thread 2
lock(A);             lock(B);
lock(B); // wait...  lock(A); // wait...
// Dono phas gaye = Deadlock`,
  },
  {
    id: 'paging',
    title: 'Paging & Virtual Memory',
    subject: 'Operating System',
    keywords: ['paging', 'virtual memory', 'page fault', 'page table', 'tlb'],
    analogy:
      'Kitab ke panne samjho — poori kitab jeb me nahi aati, lekin jo panna padhna hai wahi khol lete ho. Paging me program ke sirf zaroori hisse RAM me aate hain.',
    simple:
      'Paging memory ko chhote fixed-size pages me baant deta hai. Program ko lagta hai uske paas bahut badi memory hai (virtual memory), lekin RAM me sirf use hone wale pages rehte hain. Page RAM me na mile to page fault hota hai aur OS use disk se le aata hai.',
    exam: [
      'Page = fixed-size block of logical memory; frame = same-size block of physical memory.',
      'Page table maps page number -> frame number.',
      'Page fault: referenced page RAM me nahi hai; OS disk se load karta hai.',
      'TLB (Translation Lookaside Buffer) page-table lookup ko cache karke tez karta hai.',
      'Page replacement algorithms: FIFO, LRU, Optimal. Thrashing = page faults itne zyada ki CPU kaam hi na kar paye.',
    ],
    interview:
      'Interview me LRU vs FIFO aur Belady\'s anomaly puchte hain. Ye bhi bolo ki virtual memory har process ko isolation aur protection deti hai — ek process dusre ki memory nahi chhu sakta. Demand paging matlab page tabhi lao jab zaroorat pade.',
    code: `Logical Address = [ Page Number | Offset ]
Page Table:  Page 0 -> Frame 5
             Page 1 -> Frame 2
             Page 2 -> Disk par hai (page fault!)`,
  },
  {
    id: 'tcp-udp',
    title: 'TCP vs UDP',
    subject: 'Computer Networks',
    keywords: ['tcp', 'udp', 'protocol', 'handshake'],
    analogy:
      'TCP = registered post, receipt ke saath, pakka pahuchega. UDP = zor se awaaz lagana, suna to suna, nahi suna to dobara nahi bolenge — lekin tez hai.',
    simple:
      'TCP reliable hai: data order me, bina khoye pahuchta hai, pehle connection banta hai (3-way handshake). UDP fast hai lekin guarantee nahi deta — packet kho bhi sakta hai. Video call aur gaming me speed zyada important hai, isliye UDP; website aur file transfer me TCP.',
    exam: [
      'TCP: connection-oriented, reliable, ordered delivery, flow + congestion control.',
      'UDP: connectionless, no delivery guarantee, low overhead, faster.',
      'TCP 3-way handshake: SYN -> SYN-ACK -> ACK.',
      'TCP header 20 bytes minimum, UDP header sirf 8 bytes.',
      'Uses: TCP — HTTP, FTP, email. UDP — DNS, video streaming, online games, VoIP.',
    ],
    interview:
      'Interview me ye bolo: "reliable chahiye ya fast?" — yahi ek sawal protocol chun deta hai. QUIC (HTTP/3) UDP ke upar reliability banata hai, ye modern point hai. TCP slow-start aur congestion window bhi revise karke jao.',
    code: `TCP Handshake:
Client -- SYN -----> Server
Client <- SYN-ACK -- Server
Client -- ACK -----> Server
Ab data bhej sakte ho (reliable, ordered)`,
  },
  {
    id: 'osi-model',
    title: 'OSI Model',
    subject: 'Computer Networks',
    keywords: ['osi', 'osi model', 'layers', 'network layer'],
    analogy:
      'Chitthi bhejna samjho — tum likhte ho, lifafe me dalte ho, post office sort karta hai, truck le jata hai. Har step ka apna kaam hai. OSI model network ko aise hi 7 layers me baantta hai.',
    simple:
      'OSI model network communication ko 7 layers me samjhata hai: Physical, Data Link, Network, Transport, Session, Presentation, Application. Har layer ka apna kaam hai aur wo sirf apne upar-neeche wali layer se baat karti hai.',
    exam: [
      '7 layers (neeche se upar): Physical, Data Link, Network, Transport, Session, Presentation, Application.',
      'Network layer: IP address, routing. Data Link: MAC address, frames.',
      'Transport layer: TCP/UDP, ports, end-to-end delivery.',
      'Application layer: HTTP, FTP, SMTP, DNS jaise protocols.',
      'Har layer data me apna header jodti hai — ise encapsulation kehte hain.',
    ],
    interview:
      'Interview me puchte hain ki real internet OSI nahi, TCP/IP model (4 layers) use karta hai — OSI sirf samjhane ka framework hai. "Switch kis layer par hai, router kis par?" — switch Layer 2, router Layer 3. Ye pakka yaad rakho.',
    code: `7 Application   (HTTP, DNS)
6 Presentation  (encryption, format)
5 Session       (connection manage)
4 Transport     (TCP / UDP, ports)
3 Network       (IP, routing)
2 Data Link     (MAC, frames)
1 Physical      (cables, signals)`,
  },
  {
    id: 'overfitting',
    title: 'Overfitting (ML)',
    subject: 'Machine Learning',
    keywords: ['overfitting', 'underfitting', 'bias', 'variance', 'regularization'],
    analogy:
      'Student jo sirf pichle saal ke paper ratta maar le — wahi sawal aaya to top, naya sawal aaya to fail. Overfitting model bhi training data ratta maar leta hai, naye data par fail ho jata hai.',
    simple:
      'Overfitting matlab model training data ko itna yaad kar le ki naye data par galti karne lage. Training accuracy bahut high, test accuracy low — yahi pehchan hai. Iska ulta underfitting hai, jahan model kuch seekh hi nahi pata.',
    exam: [
      'Overfitting: high training accuracy, low test accuracy. High variance.',
      'Underfitting: dono accuracy low. High bias.',
      'Solutions: more data, regularization (L1/L2), cross-validation, early stopping, simpler model.',
      'Train/test split aur validation set se overfitting pakda jata hai.',
      'Bias-variance trade-off: dono ko balance karna hi goal hai.',
    ],
    interview:
      'Interview me practical upaay bolo: data augmentation, dropout (neural networks me), feature selection, aur cross-validation se hyperparameter tuning. "Training accuracy 99% aur test 60% hai to kya karoge?" — ye sawal pakka aata hai, jawab overfitting se shuru karo.',
    code: `# Pehchan:
train_accuracy = 0.99
test_accuracy  = 0.62
# Gap bahut bada hai -> Overfitting!
# Upaay: regularization, zyada data, simple model`,
  },
  {
    id: 'gradient-descent',
    title: 'Gradient Descent',
    subject: 'Machine Learning',
    keywords: ['gradient descent', 'learning rate', 'loss', 'cost function'],
    analogy:
      'Pahadi se andhere me neeche utarna samjho — har kadam par pair se mehsoos karo dhalaan kidhar hai, usi taraf chhota kadam badhao. Aise hi sabse neeche wali jagah (minimum loss) tak pahuchoge.',
    simple:
      'Gradient descent model ki galti (loss) kam karne ka tareeka hai. Har step me hum dekhte hain ki galti kis direction me sabse tez badhti hai (gradient), aur uske opposite direction me chhota sa kadam lete hain. Kadam ka size learning rate decide karta hai.',
    exam: [
      'Goal: loss/cost function ko minimize karna.',
      'Update rule: w = w - learning_rate x gradient.',
      'Learning rate bahut bada = overshoot/diverge; bahut chhota = bahut slow.',
      'Types: Batch, Stochastic (SGD), Mini-batch gradient descent.',
      'Local minima aur saddle points me phasna ek known problem hai.',
    ],
    interview:
      'Interview me learning rate ka role aur SGD vs batch ka trade-off puchte hain. Adam optimizer ka naam lo — ye adaptive learning rate use karta hai aur aaj kal default choice hai. Convex function me ek hi global minimum hota hai, ye bhi bolo.',
    code: `for epoch in range(1000):
    grad = compute_gradient(w)   # dhalaan ki direction
    w = w - lr * grad            # opposite direction me kadam`,
  },
  {
    id: 'closures-promises',
    title: 'Closures & Promises (JavaScript)',
    subject: 'JavaScript / React',
    keywords: ['closure', 'closures', 'promise', 'promises', 'async', 'await'],
    analogy:
      'Closure = tiffin box. Function apne saath bahar ke variables band karke le jata hai, baad me kholo to khana (data) waisa ka waisa milta hai. Promise = restaurant ka token — khana ready hoga to bula lenge, tab tak tum dusra kaam karo.',
    simple:
      'Closure me inner function apne outer function ke variables ko yaad rakhta hai, outer function khatm hone ke baad bhi. Promise future me milne wali value ka vaada hai — pending, fulfilled ya rejected. async/await promise ko saaf tareeke se likhne ka syntax hai.',
    exam: [
      'Closure: inner function + uske lexical scope ke variables ka combination.',
      'Promise states: pending, fulfilled, rejected. .then() success, .catch() error handle karta hai.',
      'async function hamesha promise return karta hai; await uske resolve hone ka wait karta hai.',
      'JavaScript single-threaded hai; event loop async kaam ko manage karta hai.',
      'Closure uses: data privacy, counters, React hooks ke andar state yaad rakhna.',
    ],
    interview:
      'Interview me counter wala closure example aur "setTimeout loop me var vs let" wala sawal classic hai. Promise.all vs Promise.race ka farak bhi puchte hain. React ke useEffect me stale closure ki problem samjha sako to bahut achha impression padega.',
    code: `function makeCounter() {
  let count = 0;              // ye variable yaad rahega
  return () => ++count;       // closure
}
const counter = makeCounter();
counter(); // 1
counter(); // 2`,
  },
  {
    id: 'oop-pillars',
    title: 'OOP Pillars',
    subject: 'OOP',
    keywords: ['oop', 'inheritance', 'polymorphism', 'encapsulation', 'abstraction', 'class', 'object'],
    analogy:
      'Car samjho — tumhe sirf steering aur pedal chalana hai (abstraction), engine andar chhupa hai (encapsulation). Truck aur car dono vehicle se bane hain (inheritance), aur dono ka horn alag bajta hai (polymorphism).',
    simple:
      'OOP ke chaar stambh hain: Encapsulation (data ko chhupakar safe rakhna), Abstraction (sirf zaroori cheez dikhana), Inheritance (parent class ki properties child ko milna), Polymorphism (ek hi naam, alag-alag behaviour).',
    exam: [
      'Encapsulation: data + methods ek class me, private fields with getters/setters.',
      'Abstraction: implementation chhupao, sirf interface dikhao (abstract class/interface).',
      'Inheritance: code reuse, "is-a" relationship. Types: single, multilevel, hierarchical.',
      'Polymorphism: compile-time (overloading) aur runtime (overriding).',
      'Class blueprint hai, object uska real instance hai.',
    ],
    interview:
      'Interview me har pillar ka real-life example maangte hain — upar wala car example kaam karega. "Interface vs abstract class" aur "composition over inheritance" ye do sawal bhi taiyaar rakho. Java me multiple inheritance class se nahi, interface se hota hai (diamond problem ki wajah se).',
    code: `class Animal {
  speak() { return '...'; }
}
class Dog extends Animal {       // Inheritance
  speak() { return 'Bhow!'; }    // Polymorphism (overriding)
}`,
  },
  {
    id: 'fundamental-rights',
    title: 'Fundamental Rights',
    subject: 'GK / Polity',
    keywords: ['fundamental rights', 'fundamental right', 'fundemental', 'maulik adhikar', 'adhikar', 'article 12', 'article 19', 'article 21', 'samvidhan ke adhikar', 'rights'],
    analogy:
      'Jaise ghar ke niyam tumhe suraksha dete hain, waise hi Fundamental Rights desh ke har nagrik ko sarkar se suraksha dete hain — ye tumhare wo adhikar hain jo koi chheen nahi sakta.',
    simple:
      'Fundamental Rights Bharat ke Samvidhan ke Part III (Article 12-35) me diye gaye 6 maulik adhikar hain: 1) Samanta ka adhikar (14-18), 2) Swatantrata ka adhikar (19-22) — bolne, ghoomne, kaam karne ki azadi, 3) Shoshan ke khilaf adhikar (23-24), 4) Dharmik swatantrata (25-28), 5) Sanskritik aur shiksha sambandhi adhikar (29-30), 6) Samvaidhanik upchar ka adhikar (32) — adhikar tode jayein to seedha Supreme Court ja sakte ho. Dr. Ambedkar ne Article 32 ko Samvidhan ka "dil aur aatma" kaha tha.',
    exam: [
      'Fundamental Rights: Part III, Article 12-35, kul 6 adhikar.',
      'Right to Equality (14-18), Right to Freedom (19-22), Right against Exploitation (23-24).',
      'Right to Freedom of Religion (25-28), Cultural & Educational Rights (29-30), Constitutional Remedies (32).',
      'Article 21: jeevan aur vyaktigat swatantrata ka adhikar — sabse bada adhikar.',
      'Article 32 ko Dr. B.R. Ambedkar ne "heart and soul of the Constitution" kaha.',
      'Right to Property (Article 31) 44th Amendment 1978 me hataya gaya, ab legal right hai (Article 300A).',
    ],
    interview:
      'GK/interview me ye points kaam aayenge: Fundamental Rights America ke Bill of Rights se prerit hain. Ye absolute nahi hain — reasonable restrictions lag sakte hain. Emergency me Article 20 aur 21 ko chhod kar baaki suspend ho sakte hain. Article 21 ka vistaar Maneka Gandhi case (1978) se hua — privacy, shiksha, saaf hawa sab isme shamil maane gaye.',
  },
  {
    id: 'photosynthesis',
    title: 'Photosynthesis',
    subject: 'Science',
    keywords: ['photosynthesis', 'prakash sanshleshan', 'ped khana', 'chlorophyll'],
    analogy:
      'Ped ko ek chhoti si rasoi samjho — suraj ki roshni uski aag hai, patte uske bartan, aur hawa-pani uska saaman. Isi rasoi me ped apna khana banata hai.',
    simple:
      'Photosynthesis wo prakriya hai jisme hare ped suraj ki roshni, hawa se carbon dioxide (CO2) aur jadon se paani lekar apna khana (glucose) banate hain, aur oxygen bahar chhodte hain. Patton me hara rang chlorophyll hota hai jo roshni pakadta hai. Samikaran: 6CO2 + 6H2O + roshni -> C6H12O6 (glucose) + 6O2.',
    exam: [
      'Photosynthesis: 6CO2 + 6H2O --(sunlight, chlorophyll)--> C6H12O6 + 6O2.',
      'Chlorophyll patton ke chloroplast me hota hai, roshni absorb karta hai.',
      'Do charan: light reaction (ATP, NADPH bante hain) aur Calvin cycle (glucose banta hai).',
      'Isi se hawa me oxygen aati hai — dharti par jeevan ka aadhar.',
    ],
    interview:
      'Interview/GK point: photosynthesis prithvi par lagbhag saari urja ka mool srot hai — khana, lakdi, koyla, petrol sab isi se aaya. Rate roshni, CO2 aur temperature par nirbhar karta hai (limiting factors).',
  },
  {
    id: 'mughal-samrajya',
    title: 'Mughal Samrajya',
    subject: 'History',
    keywords: ['mughal', 'mughal samrajya', 'babur', 'akbar', 'aurangzeb', 'bahadur shah'],
    analogy:
      'Mughal samrajya ek bade ped jaisa tha — Babur ne beej boya, Akbar ke samay ped sabse bada hua, Aurangzeb ke baad jad kamzor padti gayi aur 1857 me ped gir gaya.',
    simple:
      'Mughal samrajya 1526 me Babur ne Panipat ki pehli ladai jeet kar sthapit kiya. Akbar (1556-1605) sabse mahaan samrat maane jate hain. Aurangzeb (1658-1707) ke baad samrajya kamzor pad gaya — Maratha, Sikh aur kshetriya shaktiyan ubhri, aur Angrez (British East India Company) taakat pakadte gaye. 1857 ke vidroh ke baad aakhiri samrat Bahadur Shah Zafar ko Rangoon bhej diya gaya aur Mughal samrajya ka ant ho gaya.',
    exam: [
      'Sthapna: 1526, Babur, Panipat ki pehli ladai (Ibrahim Lodi ko haraya).',
      'Prasiddh samrat: Babur, Humayun, Akbar, Jahangir, Shah Jahan, Aurangzeb.',
      'Akbar: Din-i-Ilahi, Mansabdari pratha, sabse bada vistaar.',
      'Shah Jahan: Taj Mahal (1632-1653).',
      'Ant: 1857, Bahadur Shah Zafar aakhiri samrat, Rangoon nirvasit.',
    ],
    interview:
      'GK point: Mughal kaal ki den — sthapatya (Taj Mahal, Lal Qila), prashasan (Mansabdari, zabt bhoomi vyavastha), aur sanskritik sangam. Patan ke kaaran: Aurangzeb ki neetiyan, uttaradhikar ke jhagde, Maratha shakti aur Angrezon ka uday.',
  },
  {
    id: 'locking-mechanism',
    title: 'Locking Mechanism (DBMS)',
    subject: 'DBMS',
    keywords: ['locking', 'locking mechanism', 'lock', 'shared lock', 'exclusive lock', 'two phase locking', '2pl', 'lock manager'],
    analogy:
      'Bathroom ka darwaza samjho — andar wala lock laga deta hai, bahar wala wait karta hai. Database me bhi ek transaction data par lock laga deta hai taaki dusra usi time use badal na de.',
    simple:
      'Locking mechanism DBMS ka tareeka hai jisse ek hi data ko ek time par sirf ek transaction badal sakta hai. Shared lock (S) sirf padhne ke liye hota hai — kai log ek saath padh sakte hain. Exclusive lock (X) likhne ke liye hota hai — us time koi aur na padh sakta hai na likh. Isse data corrupt nahi hota jab kai users ek saath kaam karte hain, jaise IRCTC par seat booking ke time seat lock ho jati hai.',
    exam: [
      'Lock: permission to access a data item; lock manager grants/releases locks.',
      'Shared (S) lock: read-only, many transactions can hold it together.',
      'Exclusive (X) lock: read + write, only one transaction at a time.',
      'Two-Phase Locking (2PL): growing phase (locks acquire) then shrinking phase (locks release) — guarantees serializability.',
      'Strict 2PL: X locks held till commit — avoids cascading rollback.',
      'Locking can cause deadlock; handled by wait-die / wound-wait or deadlock detection.',
    ],
    interview:
      'Interview point: 2PL serializability guarantee karta hai lekin deadlock la sakta hai. Strict 2PL practical hai kyunki cascading rollback nahi hota. Follow-up: "Lock granularity kya hai?" — row-level lock zyada concurrency deta hai, table-level lock simple hai lekin slow. Optimistic concurrency control locking ka alternative hai jab conflict kam ho.',
  },
  {
    id: 'acid-properties',
    title: 'ACID Properties',
    subject: 'DBMS',
    keywords: ['acid', 'atomicity', 'consistency', 'isolation', 'durability', 'transaction properties'],
    analogy:
      'Bank transfer samjho — tumhare account se paise kate aur dost ke account me aaye, dono kaam ek saath hone chahiye. Beech me bijli chali jaye to paise gayab nahi hone chahiye.',
    simple:
      'ACID transaction ki chaar guarantees hain. Atomicity: poora kaam hoga ya bilkul nahi. Consistency: database hamesha sahi state me rahega. Isolation: ek saath chalne wale transactions ek dusre ko disturb nahi karenge. Durability: commit ke baad data permanent, crash ke baad bhi nahi udega.',
    exam: [
      'Atomicity: all-or-nothing; partial transaction is rolled back.',
      'Consistency: transaction takes DB from one valid state to another.',
      'Isolation: concurrent transactions appear to run one by one (serializable).',
      'Durability: committed changes survive crashes (write-ahead log).',
      'Example: bank transfer debit + credit must both happen or neither.',
    ],
    interview:
      'Interview me bank transfer example se samjhao, phir bolo isolation levels (read committed, repeatable read, serializable) performance vs correctness ka trade-off hain. NoSQL me aksar BASE model hota hai — eventual consistency, ACID se halka.',
  },
  {
    id: 'process-thread',
    title: 'Process vs Thread',
    subject: 'OS',
    keywords: ['process', 'thread', 'process vs thread', 'multithreading', 'context switch'],
    analogy:
      'Process ek poora ghar hai, thread us ghar ke andar ke log hain — sab ek hi kitchen (memory) share karte hain, isliye kaam tez hota hai lekin ek ki galti sabko pareshan kar sakti hai.',
    simple:
      'Process ek running program hai jiska apna alag memory space hota hai. Thread process ke andar ki chhoti execution unit hai — ek process ke saare threads memory share karte hain. Isliye threads banana aur switch karna sasta hai, lekin ek thread crash ho to poora process gir sakta hai.',
    exam: [
      'Process: independent memory space; Thread: shares memory with sibling threads.',
      'Thread creation/context switch is cheaper than process.',
      'Processes communicate via IPC; threads via shared memory.',
      'One thread crash can crash the whole process; process crash is isolated.',
      'Example: browser tabs = processes, download + UI in one app = threads.',
    ],
    interview:
      'Follow-up ready rakho: "Multithreading kab use karoge?" — I/O wait zyada ho ya parallel tasks hon. Race condition shared memory ki sabse badi dikkat hai, isliye mutex/semaphore lagta hai.',
  },
  {
    id: 'cpu-scheduling',
    title: 'CPU Scheduling',
    subject: 'OS',
    keywords: ['cpu scheduling', 'scheduling', 'fcfs', 'sjf', 'round robin', 'priority scheduling', 'gantt'],
    analogy:
      'Ek hi counter par line lagi hai — kaun pehle jayega, ye decide karna hi scheduling hai. Pehle aaya pehle gaya (FCFS), chhota kaam pehle (SJF), ya sabko baari-baari thoda time (Round Robin).',
    simple:
      'CPU ek time par ek hi process chala sakta hai, lekin processes bahut saare hote hain. Scheduling algorithm decide karta hai ki CPU kisko, kab aur kitni der milega. FCFS simple hai, SJF average waiting time sabse kam deta hai, Round Robin sabko time quantum dekar fair rehta hai.',
    exam: [
      'FCFS: first come first served; simple but convoy effect.',
      'SJF: shortest job first; minimum average waiting time, starvation possible.',
      'Round Robin: fixed time quantum, preemptive, good response time.',
      'Priority scheduling: higher priority first; aging solves starvation.',
      'Terms: burst time, waiting time, turnaround time = completion - arrival.',
    ],
    interview:
      'Numerical sawal pakka aata hai — Gantt chart bana kar waiting/turnaround time nikalna practice karo. Preemptive vs non-preemptive ka farq aur starvation/aging zaroor samjhao.',
  },
  {
    id: 'semaphore-mutex',
    title: 'Semaphore & Mutex',
    subject: 'OS',
    keywords: ['semaphore', 'mutex', 'critical section', 'race condition', 'synchronization', 'wait signal'],
    analogy:
      'Mutex ek bathroom ki ek chaabi hai — jiske paas chaabi, wahi andar. Semaphore parking ke slots jaisa hai — jitne slot khali, utni gaadi andar.',
    simple:
      'Jab kai threads ek hi shared data ko ek saath badalne lagein to race condition hoti hai. Mutex ek lock hai jo ek time par ek hi thread ko critical section me jaane deta hai. Semaphore ek counter hai — counting semaphore N threads ko ek saath allow kar sakta hai, binary semaphore mutex jaisa kaam karta hai.',
    exam: [
      'Critical section: code accessing shared resources; needs mutual exclusion.',
      'Mutex: locking mechanism, owner thread unlocks it.',
      'Semaphore: signalling mechanism with wait() (P) and signal() (V).',
      'Binary semaphore: 0/1; Counting semaphore: N resources.',
      'Producer-consumer problem is the classic semaphore example.',
    ],
    interview:
      'Mutex vs semaphore ka farq ownership se samjhao: mutex jisme lock kiya wahi unlock karega, semaphore koi bhi signal kar sakta hai. Deadlock ki chaar conditions bhi saath me revise kar lo.',
  },
  {
    id: 'indexing-btree',
    title: 'Indexing & B+ Tree',
    subject: 'DBMS',
    keywords: ['indexing', 'index', 'b+ tree', 'b tree', 'btree', 'database index'],
    analogy:
      'Kitaab ke peeche wala index samjho — poori kitaab nahi padhni padti, seedha page number mil jata hai. Database index bhi wahi karta hai.',
    simple:
      'Bina index ke database ko har row check karni padti hai (full table scan). Index ek alag data structure hai jo value se seedha row tak pahuncha deta hai. Zyada tar databases B+ tree index use karte hain kyunki wo disk par kam reads me search kar deta hai aur range query (jaise salary 50000 se 80000) bhi tez hoti hai.',
    exam: [
      'Index speeds up SELECT/WHERE but slows INSERT/UPDATE slightly.',
      'B+ tree: all data pointers in leaf nodes, leaves linked for range scans.',
      'Clustered index: table sorted by index (one per table); non-clustered: separate structure.',
      'Primary key automatically gets an index in most DBMS.',
      'Too many indexes waste storage and slow writes.',
    ],
    interview:
      'Follow-up: "Har column par index kyun nahi lagate?" — write slow hota hai aur storage badhta hai. Composite index me column order matter karta hai (leftmost prefix rule).',
  },
];

// Subject list UI chips ke liye
export const SUBJECTS = [...new Set(TOPICS.map((t) => t.subject))];
