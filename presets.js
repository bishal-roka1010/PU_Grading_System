(function (root) {
  'use strict';
  // Transcribed course titles, codes and credits from the linked official PU tables.
  // These are published curriculum variants, not assertions about every intake.
  // A dash denotes an elective/concentration slot; students may edit its name.
  const parse = text => text.trim().split('\n').map(line => {
    const [code, name, credits] = line.trim().split('|');
    return {code: code === '-' ? '' : code, name, credits: Number(credits)};
  });
  const rowset = (...rows) => parse(rows.join('\n'));
  const slot = name => '-|' + name + '|3';
  const three = (code, name) => code + '|' + name + '|3';
  const commonBBA2025 = [
    rowset(three('ENG 110','English'),three('MTH 110','Basic Mathematics'),three('ICT 110','IT for Business'),three('BHS 110','Behavioral Science'),three('MGT 111','Principles of Management'),'PRC 110|Software Skills Practicum|1'),
    rowset(three('BUC 201','Business Communication'),three('MTH 111','Business Mathematics'),three('ECO 110','Introduction to Microeconomics'),three('MGT 112','Fundamentals of Organizational Behavior'),three('ACC 110','Financial Accounting'),'PRC 111|Soft Skills Practicum|1'),
    rowset(three('STT 110','Business Statistics'),three('ECO 111','Introduction to Macroeconomics'),three('ACC 111','Cost & Management Accounting'),three('FIN 110','Essentials of Finance'),three('MKT 110','Principles of Marketing'),'PRC 112|Digital Marketing Practicum|1')
  ];
  const curricula = [
    {
      id:'be-computer-mth112', programme:'BE Computer Engineering', variant:'MTH 112 course table', source:'https://pu.edu.np/becomputer/',
      semesters:[
        rowset('MTH 112|Engineering Mathematics I|3','CHM 111|Chemistry|4','ENG 111|Communication Techniques|2','CMP 113|Programming in C|3','ELE 110|Basic Electrical Engineering|3','MEC 110|Mechanical Workshop|1'),
        rowset('MTH 114|Engineering Mathematics II|3','PHY 111|Physics|4','MEC 120|Engineering Drawing|2','CMP 115|Object Oriented Programming in C++|3','MEC 111|Thermal Science|2','MEC 130|Applied Mechanics I|3'),
        rowset('MTH 212|Engineering Mathematics III|3','CMP 225|Data Structure and Algorithms|3','ELE 210|Electrical Engineering Materials|2','ELE 211|Network Theory|3','ELX 211|Electronics Devices and Circuits|3','ELX 212|Logic Circuits|3'),
        rowset('MTH 214|Engineering Mathematics IV|3','ELX 231|Instrumentation|3','CMP 226|Database Management Systems|3','CMP 211|Programming Technology|3','ELX 230|Microprocessors|3','CMP 290|Project I|1'),
        rowset('MTH 230|Numerical Methods|3','MTH 220|Probability and Statistics|3','CMP 330|Operating Systems|3','CMP 332|Computer Architecture|3','CMP 241|Computer Graphics|3','CMP 326|Theory of Computation|3'),
        rowset('CMP 350|Simulation and Modeling|3','CMM 340|Data Communication|3','CMP 320|Object Oriented Software Engineering|3','ELX 312|Embedded Systems|3',slot('Elective I'),'CMP 390|Project II|2'),
        rowset('ECO 411|Engineering Economics|3','CMP 441|Image Processing & Pattern Recognition|3','CMP 455|Artificial Intelligence|3','CMP 335|Computer Networks|3','CMP 483|ICT Project Management|3',slot('Elective II')),
        rowset('CMM 442|Digital Signal Analysis and Processing|3','CMP 484|Social and Professional Issues in IT|2','MGT 321|Organization and Management|2','CMP 481|Information Systems|3',slot('Elective III'),'CMP 490|Project III|5')
      ]
    },
    {
      id:'be-software-mth112', programme:'BE Software Engineering', variant:'MTH 112 course table', source:'https://pu.edu.np/besoftware/',
      semesters:[
        rowset('MTH 112|Engineering Mathematics I|3','PHY 111|Physics|4','ENG 111|Communication Techniques|2','CMP 110|Fundamentals of IT|2','CMP 113|Programming in C|3','CMP 114|Problem Solving Techniques|3'),
        rowset('MTH 114|Engineering Mathematics II|3','ELX 212|Logic Circuits|3','MTH 130|Mathematical Foundation of Computer Science|3','MEC 120|Engineering Drawing|2','CMP 115|Object Oriented Programming in C++|3','CMP 213|Web Technology|3'),
        rowset('MTH 212|Engineering Mathematics III|3','CMP 220|Software Engineering Fundamentals|3','CMP 225|Data Structure and Algorithms|3','MTH 221|Probability and Queuing Theory|2','CMP 212|Programming in Java|3','CMP 214|Microprocessor and Assembly Language Programming|3'),
        rowset('MTH 230|Numerical Methods|3','CMP 241|Computer Graphics|3','CMP 334|Computer Organization and Architecture|3','CMP 226|Database Management Systems|3','CMP 321|Object Oriented Design and Modeling through UML|3','CMP 290|Project I|1'),
        rowset('CMP 331|Applied Operating Systems|3','CMP 350|Simulation and Modeling|3','CMP 457|Artificial Intelligence and Neural Networks|3','MGT 321|Organization and Management|2','CMP 325|Analysis and Design of Algorithms|3','CMP 311|System Programming|3'),
        rowset('CMP 335|Computer Networks|3','CMP 312|Principles of Programming Languages|3','ECO 411|Engineering Economics|3','CMP 322|Object Oriented Software Development|3','CMP 341|Multimedia Systems|3','CMP 390|Project II|2'),
        rowset('CMP 430|Real Time Systems|3','CMP 435|Distributed Systems|3','CMP 480|Enterprise Application Development|3','CMP 441|Image Processing & Pattern Recognition|3','CMP 421|Software Testing, Verification, Validation and Quality Assurance|3',slot('Elective I')),
        rowset('CMP 436|Network Programming|3','CMP 420|Software Project Management|3',slot('Elective II'),'CMP 490|Project III|5')
      ]
    },
    {
      id:'be-civil-mth112', programme:'BE Civil Engineering', variant:'MTH 112 course table', source:'https://pu.edu.np/becivil/',
      semesters:[
        rowset('MTH 112|Engineering Mathematics I|3','PHY 111|Physics|4','MEC 111|Thermal Science|2','MEC 120|Engineering Drawing|2','CMP 113|Programming in C|3','ELE 110|Basic Electrical Engineering|3'),
        rowset('MTH 114|Engineering Mathematics II|3','CHM 111|Chemistry|4','CMP 115|Object Oriented Programming in C++|3','ENG 111|Communication Techniques|3','MEC 110|Mechanical Workshop|1','MEC 130|Applied Mechanics I|3'),
        rowset('MTH 212|Engineering Mathematics III|3','MEC 131|Applied Mechanics II|2','CVL 211|Civil Engineering Materials|2','WRE 210|Fluid Mechanics|3','STR 210|Strength of Materials|3','GTE 210|Engineering Geology|3','CVL 290|Project I|1'),
        rowset('MTH 220|Probability and Statistics|3','CVL 221|Surveying I|3','ELX 110|Basic Electronics Engineering|2','MTH 230|Numerical Methods|3','WRE 211|Hydraulics|3','STR 212|Structural Analysis I|3'),
        rowset('ARC 358|Building Technology|2','WRE 350|Engineering Hydrology|2','STR 312|Structural Analysis II|3','GTE 320|Soil Mechanics|4','ENV 330|Water Supply Engineering|3','CVL 390|Project II|1','CVL 321|Surveying II|3'),
        rowset('WRE 320|Irrigation Engineering|3','STR 320|Design of Steel and Timber Structures|3','GTE 321|Foundation Engineering|3','ENV 331|Sanitary Engineering|3','STR 331|Concrete Technology & Masonry Structures|3','CVL 322|Survey Field Project|1'),
        rowset('STR 440|Design of R.C.C. Structures|3','TRP 411|Transportation Engineering I|3','WRE 430|Hydropower Engineering|3','CVL 431|Estimating and Valuation|3',slot('Elective I'),'ECO 411|Engineering Economics|3'),
        rowset('CVL 441|Construction Project Management|3','CVL 440|Engineering Professional Practice|2','TRP 412|Transportation Engineering II|3',slot('Elective II'),'CVL 490|Project III|5')
      ]
    },
    {
      id:'be-civil-2022', programme:'BE Civil Engineering', variant:'2022 curriculum', source:'https://soe.pu.edu.np/wp-content/uploads/sites/3/2025/11/BE-Course-Code-2022.xlsx-BE-Civil.pdf',
      semesters:[
        rowset('CHM 110|Applied Chemistry|2','PHY 110|Applied Physics|3','MTH 110|Calculus I|3','ENG 110|Communication Techniques|2','CMP 112|Computer Programming|3','MEC 112|Engineering Drawing|2'),
        rowset('MTH 150|Algebra and Geometry|3','MEC 150|Applied Mechanics|4','ELE 112|Basic Electrical and Electronics Engineering|3','CVL 110|Civil Engineering Materials|2','CVL 112|Civil Engineering Workshop|1','GTE 150|Engineering Geology|3','MEC 114|Introduction to Energy Engineering|2'),
        rowset('ARC 150|Building Technology|2','MTH 210|Calculus II|3','WRE 212|Fluid Mechanics|3','MTH 216|Probability and Statistics|2','STR 216|Strength of Materials|3','CVL 216|Surveying I|3'),
        rowset('MGT 250|Engineering Economics|3','WRE 250|Hydraulics|3','MTH 252|Numerical Methods|2','GTE 252|Soil Mechanics|3','STR 252|Structural Analysis I|3','CVL 252|Surveying II|3'),
        rowset('WRE 310|Engineering Hydrology|2','CVL 318|Estimating and Valuation|3','GTE 310|Foundation Engineering|3','STR 314|Structural Analysis II|3','TRP 310|Transportation Engineering I|3','ENV 310|Water Supply Engineering|3'),
        rowset('CVL 350|Civil Engineering Project I|1','STR 214|Concrete Technology and Masonry Structure|3','STR 354|Design of Steel and Timber Structure|3',slot('Elective I'),'WRE 352|Irrigation and Drainage Engineering|3','ENV 352|Sanitary Engineering|3','CVL 316|Survey Field Project|1','TRP 352|Transportation Engineering II|3'),
        rowset('CVL 450|Civil Engineering Project II|3','CVL 412|Construction Project Management|3','STR 352|Design of R.C.C. Structures|3',slot('Elective II'),'CVL 416|Engineering Professional Practice|2','WRE 410|Hydropower Engineering|3'),
        rowset(slot('Elective III'),'INT 484|Internship|6')
      ]
    },
    {
      id:'be-electrical-mth112', programme:'BE Electrical & Electronics Engineering', variant:'MTH 112 course table', source:'https://pu.edu.np/beele/',
      semesters:[
        rowset('MTH 112|Engineering Mathematics I|3','PHY 111|Physics|4','MEC 111|Thermal Science|2','MEC 120|Engineering Drawing|2','CMP 113|Programming in C|3','ELE 110|Basic Electrical Engineering|3'),
        rowset('MTH 114|Engineering Mathematics II|3','CHM 111|Chemistry|4','CMP 115|Object Oriented Programming in C++|3','ENG 111|Communication Techniques|3','MEC 110|Mechanical Workshop|1','MEC 130|Applied Mechanics I|3'),
        rowset('MTH 212|Engineering Mathematics III|3','ELE 210|Electrical Engineering Materials|2','ELE 211|Network Theory|3','ELX 212|Logic Circuits|3','ELX 210|Electronic Devices|3','ELX 220|Electromagnetic Field and Waves|3'),
        rowset('MTH 214|Engineering Mathematics IV|3','MTH 230|Numerical Methods|3','ELX 231|Instrumentation|3','ELX 214|Electronic Circuits|3','ELX 230|Microprocessors|3','ELE 220|Electrical Machines|3'),
        rowset('MGT 321|Organization and Management|2','ELE 320|Advanced Electrical Machines|3','CMM 310|Signals and Systems|3','ELE 330|Transmission and Distribution|3','ELE 322|Control Systems|3','MTH 220|Probability and Statistics|3'),
        rowset('ELX 310|Power Electronics|3','ELE 333|Power System Analysis|3','CMM 312|Communication System Engineering|3','ELE 331|Power Plant Equipment|3','ELE 332|Switch Gear and Protection|3','ELE 360|Research Methodology|2'),
        rowset('ECO 411|Engineering Economics|3','ELE 430|Transmission Line Design|3','ELE 420|Machine Design|3','ELX 430|Advanced Instrumentation|3',slot('Elective I'),'ELE 390|Project I|1'),
        rowset('ELE 431|Utilization of Electrical Power|3','ELX 460|Professional Ethics in Engineering|2','ELE 433|Power Plant Design|3','ELX 432|High Voltage Engineering|3',slot('Elective II'),'ELE 490|Project II|4')
      ]
    },
    {
      id:'be-electrical-2022', programme:'BE Electrical & Electronics Engineering', variant:'2022 curriculum', source:'https://soe.pu.edu.np/wp-content/uploads/sites/3/2025/11/BE-Course-Code-2022.xlsx-Ele.pdf',
      semesters:[
        rowset('PHY 110|Applied Physics|3','ELE 130|Basic Electrical Circuits|3','MTH 110|Calculus I|3','CMP 112|Computer Programming|3','ELE 132|Electrical Installation Practice and Safety|2','MEC 116|Basic Engineering Drawing|1','MEC 136|Engineering Workshop|1'),
        rowset('MTH 150|Algebra and Geometry|3','MEC 170|Basic Mechanical Engineering|3','ENG 110|Communication Techniques|2','ELE 174|Electrical Engineering Material|3','ELX 174|Electronic Devices|3','ELE 178|Network Theory|3'),
        rowset('MTH 210|Calculus II|3','ELX 110|Digital Logic|3','ELE 230|Electrical Machine I|3','ELX 234|Electromagnetic Fields and Waves|3','ELX 232|Electronic Circuits|3','ELE 172|Instrumentation|3'),
        rowset('MTH 250|Applied Mathematics|3','ELE 270|Control System|3','ELE 272|Electrical Machine II|2','ELX 270|Microprocessors|3','MTH 252|Numerical Methods|3','ELE 274|Transmission and Distribution Systems|3'),
        rowset('ELE 334|Control System Design|2','ELE 336|Electrical Machine Design|3','MGT 250|Engineering Economics|3','ELE 342|Power Electronics|3','ELE 340|Power System Analysis|3','ELX 330|Signals and System|3'),
        rowset('MGT 320|Engineering Management|3','ELE 372|High Voltage Engineering|3','ELX 370|Modern Communication System|3','MTH 216|Probability and Statistics|3','ELE 374|Switch Gear & Protection|3','ELE 378|Utilization of Electrical Energy|3'),
        rowset(slot('Elective I'),slot('Elective II'),'ELE 434|Power Plant Technology|3','ELE 436|Renewable Energy and Grid Integration|3','ELE 338|Research Methodology|2','ELE 440|Transmission and Distribution Design|3'),
        rowset(slot('Elective III'),'INT 488|Internship|3','PRJ 452|Major Project|3')
      ]
    },
    {
      id:'be-it-2022', programme:'BE Information Technology', variant:'2022 curriculum', source:'https://soe.pu.edu.np/wp-content/uploads/sites/3/2025/11/BE-Course-Code-2022.xlsx-BEIT.pdf',
      semesters:[
        rowset('PHY 110|Applied Physics|3','ELE 120|Basic Electrical Engineering|3','MTH 110|Calculus I|3','ELX 120|Electronics Devices and Circuits|3','MTH 120|Problem Solving Techniques|3','CMP 124|Programming in C|3'),
        rowset('MTH 150|Algebra and Geometry|3','MEC 116|Basic Engineering Drawing|1','ENG 110|Communication Techniques|2','CMP 122|Computer Workshop|1','ELX 110|Digital Logic|3','CMP 116|Discrete Structure|3','CMP 162|Object Oriented Programming in C++|3'),
        rowset('CMP 228|Advanced Programming with Java|3','MTH 210|Calculus II|3','CMP 160|Data Structure and Algorithms|3','ELE 172|Instrumentation|3','MTH 216|Probability and Statistics|2','CMP 230|Software Engineering Fundamentals|3'),
        rowset('MTH 250|Applied Mathematics|3','CMP 266|Applied Operating Systems|3','CMP 222|Database Management System|3','ELX 176|Microprocessor and Computer Architecture|3','CMP 268|System Administration and IT Infrastructure Services|2','CMP 168|Web Technology|3'),
        rowset('CMP 234|Computer Graphics|3','MGT 332|Entrepreneurship and Professional Practice|2','CMP 328|IT Architecture|3','CMP 333|Multimedia Systems|2','MTH 252|Numerical Methods|2','CMP 270|Research Fundamentals|2','CMM 320|Signal, System and Processing|3'),
        rowset('CMP 344|Computer Networks|3','CMM 220|Data Communication|3','CMP 360|Data Science and Analytics|3',slot('Elective I'),'MGT 320|Engineering Management|2','CMP 370|Internet of Things|2','PRJ 360|Project I|1'),
        rowset(slot('Elective II'),'MGT 250|Engineering Economics|3','CMP 428|ICT Project Management|3','CMP 444|Information Systems|3','CMP 432|Intelligent System|3','CMP 434|IT System Security|3'),
        rowset(slot('Elective III'),'INT 494|Internship|3','PRJ 452|Project II|3')
      ]
    },
    {
      id:'be-mechanical-2024', programme:'BE Mechanical Engineering', variant:'2024 curriculum', source:'https://soe.pu.edu.np/wp-content/uploads/sites/3/2025/11/Mechanical-Engineering_Course-Structure.pdf',
      semesters:[
        rowset('MTH 110|Calculus I|3','PHY 110|Applied Physics|3','CHM 110|Applied Chemistry|2','CMP 110|Fundamentals of Computer Programming|3','MEC 114|Engineering Drawing I|2','MEC 116|Engineering Mechanics I|3'),
        rowset('MTH 150|Algebra and Geometry|3','ELE 112|Basic Electrical and Electronics Engineering|3','MEC 122|Engineering Drawing II|2','MEC 124|Engineering Mechanics II|3','MEC 126|Engineering Thermodynamics I|3','MEC 128|Workshop Technology|3'),
        rowset('MTH 210|Calculus II|3','ELE 232|Electrical Machines|3','MEC 232|Instrumentation and Measurement|3','MEC 234|Strength of Materials|3','MEC 236|Engineering Thermodynamics II|3','MEC 238|Manufacturing and Production Processes|3'),
        rowset('MTH 252|Numerical Methods|2','ELE 246|Control Systems|3','MEC 240|Material Science|3','MEC 242|Mechanics of Solids|3','MEC 244|Fluid Mechanics|3','MEC 246|Theory of Machines and Mechanism|3'),
        rowset('MTH 216|Probability and Statistics|2','MEC 350|Fluid Machines|3','MEC 352|Dynamics of Machinery|3','MEC 354|Design of Machine Elements|3','MEC 356|Heat and Mass Transfer|3','IND 350|Industrial Engineering and Management|3'),
        rowset('ENG 360|Technical Communication Skill|2','MEC 360|Finite Element Method|3','MEC 362|Mechanical System Design|3','MEC 364|Automotive Technology|3','MEC 366|Robotics and Automation|3','IND 360|Fundamentals of Engineering Economics|3','MEC 368|Minor Project|1'),
        rowset('MEC 470|Hydraulic and Pneumatic Systems|3','IND 470|Project Management and Professional Practice|3','MEC 472|Energy and Environment|3',slot('Elective I'),slot('Elective II'),'MEC 474|Major Project I|1'),
        rowset(slot('Elective III'),'MEC 480|Major Project II|2','INT 482|Internship|6')
      ]
    },
    {
      id:'bba-legacy', programme:'BBA', variant:'ENG 101 course table', source:'https://sob.pu.edu.np/index.php/?id=9&r=programs%2Fprogramdetails',
      semesters:[
        rowset(three('ENG 101','English I'),three('MTH 101','Business Mathematics I'),three('ACC 121','Financial Accounting I'),three('MGT 111','Principles of Management'),three('MGT 101','Computer & IT Applications')),
        rowset(three('ENG 102','English II'),three('MTH 102','Business Mathematics II'),three('ACC 122','Financial Accounting II'),three('PSY 201','General Psychology'),three('ECO 111','Introductory Microeconomics')),
        rowset(three('ENG 201','Business Communication'),three('STT 101','Business Statistics'),three('FIN 131','Essentials of Finance'),three('SOC 101','Fundamentals of Sociology'),three('ECO 201','Introductory Macroeconomics')),
        rowset(three('ENG 202','Business Communication II'),three('STT 201','Data Analysis and Modeling'),three('MGT 211','Fundamentals of Organizational Behavior'),three('MKT 241','Principles of Marketing'),three('FIN 231','Financial Management')),
        rowset(three('ACC 221','Basics of Managerial Accounting'),three('RCH 311','Business Research Methods'),three('MGT 314','Management of Human Resources'),three('MGT 311','Fundamentals of Operations Management'),slot('Concentration I')),
        rowset(three('MIS 201','Introduction to Management Information System'),three('LAW 291','Legal Aspects of Business & Technology'),three('MGT 212','Business & Society'),three('PRJ 491','Project Work'),slot('Concentration II')),
        rowset(three('MGT 411','Business Environment in Nepal'),three('MGT 312','Fundamentals of Entrepreneurship'),three('INT 391','Internship'),slot('Elective I'),slot('Concentration III')),
        rowset(three('MGT 412','Strategic Management'),three('MGT 313','Introduction to International Business'),three('MGT 202','Essentials of e-Business'),slot('Elective II'),slot('Concentration IV'))
      ]
    },
    {
      id:'bba-2025', programme:'BBA', variant:'2025 prospectus · ENG 110', source:'https://sob.pu.edu.np/images/publication/publication1753093518.pdf#page=16',
      semesters:[
        ...commonBBA2025,
        rowset(three('STT 111','Data Analysis and Modeling'),three('MGT 113','Business and Society'),three('RCH 110','Business Research Methods'),three('MGT 114','Human Resource Management'),three('FIN 111','Introduction to Financial Management'),'PRC 114|Academic Writing|1'),
        rowset(three('MGT 115','Entrepreneurship and Innovation'),three('MGT 116','Fundamentals of Operations Management'),three('MIS 110','Management Information System'),three('MGT 117','Project Management'),slot('Concentration I'),'PRC 113|Fintech Practicum|1'),
        rowset(three('MIS 111','Essentials of e-Business'),three('MGT 118','International Business'),three('PRJ 110','Project Work'),slot('Concentration II'),slot('Elective I'),'PRJ 111|Business Development Project|2'),
        rowset(three('MGT 119','Strategic Management'),three('LAW 110','Business Law'),slot('Concentration III'),slot('Elective II'),three('MGT 120','Business Environment'),'PRJ 112|Community Engagement Project|2'),
        rowset('INT 110|Internship|6')
      ]
    },
    {
      id:'bba-bi-legacy', programme:'BBA Banking & Insurance', variant:'ENG 101 course table', source:'https://sob.pu.edu.np/index.php/?id=10&r=programs%2Fprogramdetails',
      semesters:[
        rowset(three('ENG 101','English I'),three('MTH 101','Business Mathematics I'),three('ECO 101','Introductory Microeconomics'),three('SOC 101','Fundamentals of Sociology'),three('PSY 101','General Psychology')),
        rowset(three('ENG 102','English II'),three('MTH 102','Business Mathematics II'),three('ACC 121','Financial Accounting I'),three('MGT 111','Principles of Management'),three('ECO 201','Introductory Macroeconomics')),
        rowset(three('ENG 203','Business Communication'),three('STT 101','Business Statistics'),three('FIN 132','Principles of Insurance'),three('ACC 122','Financial Accounting II'),three('MGT 211','Fundamentals of Organizational Behaviour')),
        rowset(three('FIN 238','Risk & Insurance Management'),three('FIN 131','Essentials of Finance'),three('STT 201','Data Analysis & Modeling'),three('ACC 221','Basics of Managerial Accounting'),three('RCH 311','Business Research Methods')),
        rowset(three('MIS 201','Introduction to Management Information System'),three('FIN 437','Financial Institutions & Markets'),three('FIN 236','Management of Commercial Banks'),three('MGT 314','Management of Human Resources'),three('MKT 241','Principles of Marketing'),three('PRJ 492','Project Work')),
        rowset(three('MIS 202','Essentials of e-Business'),three('FIN 231','Financial Management'),three('LAW 292','Legal Aspects of Banking and Insurance'),three('FIN 233','Life and Health Insurance'),three('INT 392','Internship')),
        rowset(three('MGT 311','Fundamentals of Operations Management'),three('MGT 391','Property and Liability Insurance'),three('FIN 334','Treasury Management'),three('FIN 335','Credit Risk Management'),slot('Elective I')),
        rowset(three('MGT 411','Business Environment in Nepal'),three('MGT 412','Strategic Management'),three('MGT 337','International Banking and Insurance'),slot('Elective II'))
      ]
    },
    {
      id:'bba-finance-2025', programme:'BBA Finance', variant:'2025 prospectus · ENG 110', source:'https://sob.pu.edu.np/images/publication/publication1753093518.pdf#page=19',
      semesters:[
        ...commonBBA2025,
        rowset(three('STT 111','Data Analysis and Modeling'),three('RCH 110','Business Research Methods'),three('MGT 114','Human Resource Management'),three('MIS 110','Management Information System'),three('FIN 310','Corporate Finance'),'PRC 114|Academic Writing|1'),
        rowset(three('MGT 115','Entrepreneurship and Innovation'),three('MGT 116','Fundamentals of Operations Management'),three('FIN 317','Financial Institutions and Market'),slot('Concentration I'),slot('Concentration II'),'PRC 113|Fintech Practicum|1'),
        rowset(three('MIS 111','Essentials of e-Business'),three('FIN 313','Fundamentals of Investment Management'),three('PRJ 110','Project Work'),slot('Concentration III'),slot('Concentration IV'),slot('Elective I')),
        rowset(three('MGT 119','Strategic Management'),three('MGT 120','Business Environment'),'LAW 211|Financial Law|2',slot('Concentration V'),slot('Elective II'),'PRJ 112|Community Engagement Project|2'),
        rowset('INT 110|Internship|6')
      ]
    }
  ];
  const get = id => curricula.find(p => p.id === id) || null;
  const label = p => p.programme + ' — ' + p.variant;
  const programmes = [...new Set(curricula.map(p=>p.programme))];
  const variants = programme => curricula.filter(p=>p.programme===programme);
  const nextCredits = (id, completed) => {
    const rows=getSemester(id,Number(completed)+1);
    return rows?credits(rows):null;
  };
  const getSemester = (id, semester) => get(id)?.semesters[Number(semester)-1] || null;
  const credits = courses => courses.reduce((total,c) => total + c.credits, 0);
  const subjectRows = (id, semester) => getSemester(id,semester)?.map(c => ({name:c.name,code:c.code,credits:String(c.credits),grade:''})) || null;
  function semesterRows(id, completed) {
    const p = get(id), n=Number(completed);
    if (!p || !Number.isInteger(n) || n < 1 || n > p.semesters.length) return null;
    return p.semesters.slice(0,n).map((c,i) => ({name:'',semester:i+1,credits:String(credits(c)),grade:''}));
  }
  const api = {curricula, programmes, variants, nextCredits, get, label, getSemester, credits, subjectRows, semesterRows};
  if(typeof module !== 'undefined' && module.exports) module.exports=api;
  else root.PUPresets=api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
