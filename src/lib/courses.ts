// Curated YouTube lessons. Verified on 2026-09-27: every video exists, is embeddable,
// and comes from the official channel. Views/likes are a snapshot from that date.

export interface Lesson {
  videoId: string;
  title: string;      // Arabic label shown in the app
  original: string;   // original YouTube title
  minutes: number;
  views: number;
  likes: number;
  published: string;
}

export interface Course {
  id: string;
  skill: "python" | "pandas" | "sql" | "viz" | "comm";
  title: string;
  channel: string;
  channelUrl: string;
  lang: "ar" | "en";
  playlist: string;
  why: string;
  lessons: Lesson[];
}

export const STATS_DATE = "2026-09-27";

export const COURSES: Course[] = [
  {
    "id": "python-basics",
    "skill": "python",
    "title": "أساسيات Python",
    "channel": "Elzero Web School",
    "channelUrl": "https://www.youtube.com/@ElzeroWebSchool",
    "lang": "ar",
    "playlist": "PLZNz7wrFA85CmVE3gP7e2wsc9t6JnwVGU",
    "why": "أشهر سلسلة Python عربية؛ دروس قصيرة (4–10 دقائق) وشرح متدرّج من الصفر.",
    "lessons": [
      {
        "videoId": "zlkIcCHj3Dg",
        "title": "التعامل مع البيانات",
        "original": "Learn Python in Arabic #005 - Dealing With Data in Python",
        "minutes": 4,
        "views": 488183,
        "likes": 13280,
        "published": "2020-04-02"
      },
      {
        "videoId": "hQnZxqp3Q0Y",
        "title": "المتغيرات",
        "original": "Learn Python in Arabic #007 - Variables Part One",
        "minutes": 8,
        "views": 464679,
        "likes": 12365,
        "published": "2020-04-03"
      },
      {
        "videoId": "j0Wktr70Cgw",
        "title": "النصوص Strings",
        "original": "Learn Python in Arabic #011 - Strings",
        "minutes": 7,
        "views": 360491,
        "likes": 9945,
        "published": "2020-04-04"
      },
      {
        "videoId": "PEp4oqzthnw",
        "title": "فهرسة النصوص وتقطيعها",
        "original": "Learn Python in Arabic #012 - Strings - Indexing And Slicing",
        "minutes": 10,
        "views": 359852,
        "likes": 10692,
        "published": "2020-04-04"
      },
      {
        "videoId": "prv7cVm2dxE",
        "title": "العمليات الحسابية",
        "original": "Learn Python in Arabic #020 - Arithmetic Operators",
        "minutes": 9,
        "views": 199177,
        "likes": 6611,
        "published": "2020-04-06"
      },
      {
        "videoId": "v8ZehXS3XF0",
        "title": "الشروط If و Elif و Else",
        "original": "Learn Python in Arabic #041 - Control Flow - If, Elif, Else",
        "minutes": 9,
        "views": 156161,
        "likes": 5337,
        "published": "2020-04-15"
      },
      {
        "videoId": "4YolrVX6f1Q",
        "title": "حلقة For",
        "original": "Learn Python in Arabic #051 - Loop For and Else",
        "minutes": 6,
        "views": 149056,
        "likes": 4559,
        "published": "2020-04-22"
      },
      {
        "videoId": "Izwd_n-Ufqo",
        "title": "الدوال والإرجاع",
        "original": "Learn Python in Arabic #056 - Function And Return",
        "minutes": 6,
        "views": 230716,
        "likes": 7067,
        "published": "2020-04-25"
      }
    ]
  },
  {
    "id": "data-structures",
    "skill": "python",
    "title": "هياكل البيانات في Python",
    "channel": "Elzero Web School",
    "channelUrl": "https://www.youtube.com/@ElzeroWebSchool",
    "lang": "ar",
    "playlist": "PLZNz7wrFA85CmVE3gP7e2wsc9t6JnwVGU",
    "why": "تكملة السلسلة نفسها: القوائم والقواميس هي أساس التعامل مع البيانات قبل Pandas.",
    "lessons": [
      {
        "videoId": "EpZH9JozUzA",
        "title": "القوائم Lists",
        "original": "Learn Python in Arabic #021 - Lists",
        "minutes": 11,
        "views": 276518,
        "likes": 7786,
        "published": "2020-04-07"
      },
      {
        "videoId": "b5cFjJ278Vk",
        "title": "دوال القوائم",
        "original": "Learn Python in Arabic #022 - Lists Methods Part One",
        "minutes": 8,
        "views": 215612,
        "likes": 6416,
        "published": "2020-04-07"
      },
      {
        "videoId": "gwKxpFG_h_8",
        "title": "الصفوف Tuples",
        "original": "Learn Python in Arabic #024 - Tuples And Methods Part One",
        "minutes": 7,
        "views": 195635,
        "likes": 5868,
        "published": "2020-04-07"
      },
      {
        "videoId": "PSc6QX4Py7k",
        "title": "المجموعات Sets",
        "original": "Learn Python in Arabic #026 - Set",
        "minutes": 6,
        "views": 179043,
        "likes": 5498,
        "published": "2020-04-09"
      },
      {
        "videoId": "BQ7jFrysbQU",
        "title": "القواميس Dictionaries",
        "original": "Learn Python in Arabic #030 - Dictionary",
        "minutes": 11,
        "views": 208314,
        "likes": 6422,
        "published": "2020-04-11"
      },
      {
        "videoId": "oNLaNJrU8r8",
        "title": "دوال القواميس",
        "original": "Learn Python in Arabic #031 - Dictionary Methods Part One",
        "minutes": 4,
        "views": 138381,
        "likes": 4613,
        "published": "2020-04-11"
      },
      {
        "videoId": "zTLmupb3cKg",
        "title": "المرور على القواميس بالحلقات",
        "original": "Learn Python in Arabic #055 - Loop Advanced Dictionary",
        "minutes": 6,
        "views": 100239,
        "likes": 3911,
        "published": "2020-04-22"
      }
    ]
  },
  {
    "id": "pandas",
    "skill": "pandas",
    "title": "تحليل البيانات بـ Pandas",
    "channel": "Alex The Analyst",
    "channelUrl": "https://www.youtube.com/@AlexTheAnalyst",
    "lang": "en",
    "playlist": "PLUaB-1hjhk8GZOuylZqLz-Qt9RIdZZMBE",
    "why": "سلسلة موجّهة لمحللي البيانات تحديدًا، وتنتهي بتنظيف البيانات والتحليل الاستكشافي على ملفات حقيقية.",
    "lessons": [
      {
        "videoId": "dUpyC40cF6Q",
        "title": "قراءة الملفات",
        "original": "Reading in Files in Pandas | Python Pandas Tutorials",
        "minutes": 19,
        "views": 338680,
        "likes": 5163,
        "published": "2023-02-28"
      },
      {
        "videoId": "kB7FV-ijdqE",
        "title": "تصفية الصفوف والأعمدة",
        "original": "Filtering Columns and Rows in Pandas | Python Pandas Tutorials",
        "minutes": 12,
        "views": 161752,
        "likes": 3244,
        "published": "2023-03-07"
      },
      {
        "videoId": "mBCG9J1TVTc",
        "title": "الفهارس Indexes",
        "original": "Indexes in Pandas | Python Pandas Tutorials",
        "minutes": 11,
        "views": 101093,
        "likes": 2224,
        "published": "2023-03-21"
      },
      {
        "videoId": "VRmXto2YA2I",
        "title": "التجميع Group By",
        "original": "Group By and Aggregate Functions in Pandas | Python Pandas Tutorials",
        "minutes": 11,
        "views": 168220,
        "likes": 3890,
        "published": "2023-04-04"
      },
      {
        "videoId": "TPivN7tpdwc",
        "title": "دمج الجداول Merge",
        "original": "Merging DataFrames in Pandas | Python Pandas Tutorials",
        "minutes": 22,
        "views": 200862,
        "likes": 4201,
        "published": "2023-05-02"
      },
      {
        "videoId": "bDhvCp3_lYw",
        "title": "تنظيف البيانات",
        "original": "Data Cleaning in Pandas | Python Pandas Tutorials",
        "minutes": 39,
        "views": 615898,
        "likes": 13847,
        "published": "2023-05-23"
      },
      {
        "videoId": "Liv6eeb1VfE",
        "title": "التحليل الاستكشافي EDA",
        "original": "Exploratory Data Analysis in Pandas | Python Pandas Tutorials",
        "minutes": 32,
        "views": 263805,
        "likes": 5568,
        "published": "2023-06-06"
      }
    ]
  },
  {
    "id": "sql",
    "skill": "sql",
    "title": "SQL للمحللين",
    "channel": "Alex The Analyst",
    "channelUrl": "https://www.youtube.com/@AlexTheAnalyst",
    "lang": "en",
    "playlist": "PLUaB-1hjhk8Fq6RBY-3MQ5MCXB5qxb8VA",
    "why": "MySQL مجاني وسهل التثبيت، والسلسلة من أكثر دروس SQL مشاهدة للمحللين (أول درس تجاوز 1.8 مليون مشاهدة).",
    "lessons": [
      {
        "videoId": "wgRwITQHszU",
        "title": "تثبيت MySQL وإنشاء قاعدة بيانات",
        "original": "Installing MySQL and Creating Databases | MySQL for Beginners",
        "minutes": 12,
        "views": 1805548,
        "likes": 21952,
        "published": "2023-10-31"
      },
      {
        "videoId": "HYD8KjPB9F8",
        "title": "جملة SELECT",
        "original": "Select Statement in MySQL | Beginner MySQL Series",
        "minutes": 11,
        "views": 643613,
        "likes": 7732,
        "published": "2023-11-07"
      },
      {
        "videoId": "MARn_mssG4A",
        "title": "شرط WHERE",
        "original": "Where Clause in MySQL | Beginner MySQL Series",
        "minutes": 12,
        "views": 410956,
        "likes": 6253,
        "published": "2023-11-21"
      },
      {
        "videoId": "zgYqUP_PhQo",
        "title": "GROUP BY و ORDER BY",
        "original": "Group By + Order By in MySQL | Beginner MySQL Series",
        "minutes": 11,
        "views": 377130,
        "likes": 6034,
        "published": "2023-11-28"
      },
      {
        "videoId": "dCNjUOc1cBY",
        "title": "الفرق بين HAVING و WHERE",
        "original": "Having vs Where in MySQL | Beginner MySQL Series",
        "minutes": 4,
        "views": 281861,
        "likes": 4645,
        "published": "2023-12-05"
      },
      {
        "videoId": "lXQzD09BOH0",
        "title": "الربط JOIN",
        "original": "Joins in MySQL | Intermediate MySQL",
        "minutes": 17,
        "views": 493690,
        "likes": 6544,
        "published": "2024-01-16"
      },
      {
        "videoId": "RYIiOG4LsvQ",
        "title": "جملة CASE",
        "original": "Case Statements in MySQL | Intermediate MySQL",
        "minutes": 9,
        "views": 201569,
        "likes": 3402,
        "published": "2024-02-13"
      },
      {
        "videoId": "7NBt0V8ebGk",
        "title": "دوال النوافذ Window Functions",
        "original": "Window Functions in MySQL | Intermediate MySQL",
        "minutes": 13,
        "views": 276918,
        "likes": 7037,
        "published": "2024-02-27"
      }
    ]
  },
  {
    "id": "visualization",
    "skill": "viz",
    "title": "تصوير البيانات بـ Matplotlib",
    "channel": "Corey Schafer",
    "channelUrl": "https://www.youtube.com/@coreyms",
    "lang": "en",
    "playlist": "PL-osiE80TeTvipOqomVEeZ1HRrcEvtZB_",
    "why": "Corey Schafer مرجع معروف لشرح Python؛ السلسلة تبني كل رسم على بيانات CSV حقيقية.",
    "lessons": [
      {
        "videoId": "UO98lJQ3QGI",
        "title": "أول رسم وتخصيصه",
        "original": "Matplotlib Tutorial (Part 1): Creating and Customizing Our First Plots",
        "minutes": 35,
        "views": 1179681,
        "likes": 20541,
        "published": "2019-06-10"
      },
      {
        "videoId": "nKxLfUrkLE8",
        "title": "الأعمدة وتحليل ملفات CSV",
        "original": "Matplotlib Tutorial (Part 2): Bar Charts and Analyzing Data from CSVs",
        "minutes": 34,
        "views": 388602,
        "likes": 7387,
        "published": "2019-06-11"
      },
      {
        "videoId": "XDv6T4a0RNc",
        "title": "المدرجات التكرارية Histograms",
        "original": "Matplotlib Tutorial (Part 6): Histograms",
        "minutes": 17,
        "views": 212774,
        "likes": 4435,
        "published": "2019-06-15"
      },
      {
        "videoId": "zZZ_RCwp49g",
        "title": "رسوم التشتت Scatter",
        "original": "Matplotlib Tutorial (Part 7): Scatter Plots",
        "minutes": 21,
        "views": 199608,
        "likes": 4267,
        "published": "2019-06-16"
      },
      {
        "videoId": "_LWjaAiKaf8",
        "title": "السلاسل الزمنية",
        "original": "Matplotlib Tutorial (Part 8): Plotting Time Series Data",
        "minutes": 17,
        "views": 202746,
        "likes": 3680,
        "published": "2019-06-17"
      },
      {
        "videoId": "XFZRVnP-MTU",
        "title": "الرسوم المتعددة Subplots",
        "original": "Matplotlib Tutorial (Part 10): Subplots",
        "minutes": 21,
        "views": 266564,
        "likes": 5835,
        "published": "2019-06-19"
      }
    ]
  },
  {
    "id": "portfolio-project",
    "skill": "comm",
    "title": "مشروع تحليل متكامل",
    "channel": "Alex The Analyst",
    "channelUrl": "https://www.youtube.com/@AlexTheAnalyst",
    "lang": "en",
    "playlist": "PLUaB-1hjhk8H48Pj32z4GZgGWyylqv85f",
    "why": "أشهر سلسلة مشاريع لمحللي البيانات على يوتيوب (المشروع الأول قرابة 2.5 مليون مشاهدة)، وتنتهي بمشروع لملفك.",
    "lessons": [
      {
        "videoId": "qfyynHBFOsM",
        "title": "استكشاف البيانات بـ SQL",
        "original": "Data Analyst Portfolio Project | SQL Data Exploration | Project 1/4",
        "minutes": 77,
        "views": 2491058,
        "likes": 40748,
        "published": "2021-05-04"
      },
      {
        "videoId": "8rO7ztF4NtU",
        "title": "تنظيف البيانات بـ SQL",
        "original": "Data Analyst Portfolio Project | Data Cleaning in SQL | Project 3/4",
        "minutes": 55,
        "views": 495307,
        "likes": 8885,
        "published": "2021-05-25"
      },
      {
        "videoId": "iPYVYBtUTyE",
        "title": "تحليل الارتباط بـ Python",
        "original": "Data Analyst Portfolio Project | Correlation in Python | Project 4/4",
        "minutes": 61,
        "views": 226297,
        "likes": 3757,
        "published": "2021-06-22"
      }
    ]
  }
];
