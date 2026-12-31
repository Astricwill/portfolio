// EDIT THIS FILE to update your content.
const LINKS = {
  email: "godswilljani@gmail.com",
  linkedin: "https://linkedin.com/in/godswill-james",
  github: "https://github.com/Astricwill",
}; // e.g. email:"you@example.com", github:"https://github.com/you"
// cat: data | ai | web. Add image:"assets/x.jpg", github:"url", demo:"url". hidden:true hides a card.
const PROJECTS = [
  {
    title: "Credit Risk & Loan Default Predictor",
    cat: ["data", "ai", "web"],
    image: "assets/images/CRD.png",
    github: "https://github.com/Astricwill/credit-risk-prediction",
    demo: "https://credit-risk-prediction-focrswszs3bjwkuc8wktjd.streamlit.app/",
    tech: "Python, Scikit-learn, XGBoost, SHAP, Streamlit",
    short: "Estimates loan default risk and explains the drivers.",
    long: "Compares logistic regression, decision tree, random forest and XGBoost on a synthetic set of 20,000 applications. The calibrated logistic regression reached a holdout ROC-AUC of 0.7722. Includes SHAP analysis and a risk dashboard.",
  },
  {
    title: "Lifestyle Pattern Prediction",
    cat: ["data", "ai"],
    image: "assets/images/LPP.png",
    github: "https://github.com/Astricwill/my-final-year-project",
    demo: "https://my-final-year-project-5j5krhm9e7urx7jbl4uhuc.streamlit.app/",
    tech: "Python, Pandas, Scikit-learn",
    short: "Predicts student lifestyle patterns with machine learning.",
    long: "Data cleaning, feature selection and evaluation of logistic regression, decision tree and random forest models.",
  },
  {
    title: "Fire Outbreak Analysis",
    cat: ["data"],
    image: "assets/images/FODA.png",
    github: "https://github.com/Astricwill/Fire-outbreak-Detection-App.git",
    demo: "",
    tech: "Python",
    short: "Finds fire risk patterns in sensor data.",
    long: "Preprocessing and exploratory analysis of sensor datasets to identify patterns linked to fire outbreak risk.",
  },
  {
    title: "PPE Detection System",
    cat: ["ai"],
    image: "",
    github: "https://github.com/Astricwill/PPE-Detection-System.git",
    demo: "",
    tech: "Python, YOLOv8, OpenCV",
    short: "Checks safety gear from a live webcam.",
    long: "Detects helmets, safety vests, gloves and boots, shows a live overlay and FPS, and returns Access Granted or Access Denied.",
  },
  {
    title: "Sales Analytics Dashboard",
    cat: ["data", "web"],
    image: "assets/images/SAD.png",
    github: "https://github.com/Astricwill/Sales-Analysis-Dashboard",
    demo: "https://sales-analysis-dashboard-5vv6k5pkdt3kgpdzm6tkqt.streamlit.app",
    tech: "SQL, Python, Streamlit",
    short: "Turns sales queries into an interactive dashboard.",
    long: "Built on a sales, customer and revenue practice database.",
  },
  {
    title: "Shield Fraud Detection",
    cat: ["data", "ai", "web"],
    image: "assets/images/SFD.png",
    github: "",
    demo: "",
    tech: "Python, Streamlit",
    short: "Screens transactions for possible fraud.",
    long: "Engineered features, a class-balanced classifier with a tuned threshold, and single or batch CSV screening.",
  },
  {
    title: "Personal Finance Intelligence",
    cat: ["data", "ai", "web"],
    image: "assets/images/PFI.png",
    github: "https://github.com/Astricwill/Personal-Finance-Intelligence.git",
    demo: "https://astricwill-personal-finance-intelligence-app-q54hqm.streamlit.app/",
    tech: "Python, Pandas, Streamlit, scikit-learn, statsmodels, Plotly",
    short: "Analyses, categorises and forecasts spending.",
    long: "Uses synthetic 12-month transaction data, TF-IDF with logistic regression for categories and a 3-month forecast.",
  },
];
const SKILLS={"Programming":["Python","JavaScript","HTML","CSS","SQL"],"Data science and ML":["Pandas","NumPy","Scikit-learn","Matplotlib","Seaborn","Machine Learning","Data Visualization"],"AI and development":["Streamlit","FastAPI","OpenCV","YOLO","Git and GitHub"]};
// file: "assets/certificate.pdf"
const CERTS=[{title:"Python Beginners",org:"NCAIR, NITDA",date:"23 April 2025",file:"assets/Certificate/Godswill Anietie James.pdf"},{title:"Python Advanced",org:"NCAIR, NITDA",date:"5 June 2025",file:"assets/Certificate/Godswill James.pdf"}];
