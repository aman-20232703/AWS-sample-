const form = document.getElementById("lifeSurveyForm");
const resultCard = document.getElementById("resultCard");
const errorMessage = document.getElementById("errorMessage");

const resultSummary = document.getElementById("resultSummary");
const longevityBand = document.getElementById("longevityBand");
const riskScore = document.getElementById("riskScore");
const recommendationsList = document.getElementById("recommendations");

function toNumber(value) {
  const n = Number(value);
  return Number.isNaN(n) ? 0 : n;
}

function calculateBMI(heightCm, weightKg) {
  const heightM = heightCm / 100;
  if (!heightM) {
    return 0;
  }
  return weightKg / (heightM * heightM);
}

function evaluateProfile(data) {
  let score = 50;
  const recommendations = [];

  const age = toNumber(data.age);
  const bmi = calculateBMI(toNumber(data.heightCm), toNumber(data.weightKg));
  const exerciseMinutes = toNumber(data.exerciseMinutes);
  const sleepHours = toNumber(data.sleepHours);
  const nutrition = toNumber(data.nutrition);
  const systolicBP = toNumber(data.systolicBP);
  const bloodSugar = toNumber(data.bloodSugar);
  const cholesterol = toNumber(data.cholesterol);

  // Age trend adjustment. This is not a prediction model, only a risk-leaning indicator.
  if (age >= 60) score -= 8;
  else if (age >= 45) score -= 4;
  else if (age <= 30) score += 3;

  if (bmi >= 30 || bmi < 18.5) {
    score -= 6;
    recommendations.push(
      "Aim for a healthy weight range with a personalized nutrition and activity plan.",
    );
  } else if (bmi >= 22 && bmi <= 27) {
    score += 3;
  }

  if (exerciseMinutes >= 150) score += 7;
  else if (exerciseMinutes >= 75) score += 2;
  else {
    score -= 6;
    recommendations.push(
      "Increase weekly activity toward at least 150 minutes of moderate exercise.",
    );
  }

  if (sleepHours >= 7 && sleepHours <= 9) score += 5;
  else {
    score -= 4;
    recommendations.push(
      "Improve sleep consistency and target around 7-9 hours daily.",
    );
  }

  if (data.smoking === "never") score += 8;
  if (data.smoking === "former") score += 2;
  if (data.smoking === "current-light") {
    score -= 10;
    recommendations.push(
      "Reduce smoking exposure and seek a structured quit plan.",
    );
  }
  if (data.smoking === "current-heavy") {
    score -= 16;
    recommendations.push(
      "Smoking cessation is the highest impact step for long-term health.",
    );
  }

  if (data.alcohol === "none" || data.alcohol === "light") score += 3;
  if (data.alcohol === "moderate") score -= 2;
  if (data.alcohol === "high") {
    score -= 7;
    recommendations.push(
      "Lower alcohol intake to reduce long-term liver and heart risk.",
    );
  }

  if (nutrition >= 5) score += 4;
  else {
    score -= 3;
    recommendations.push(
      "Increase fiber-rich fruits and vegetables to at least 5 servings per day.",
    );
  }

  if (data.stress === "low") score += 3;
  if (data.stress === "moderate") score -= 1;
  if (data.stress === "high") {
    score -= 5;
    recommendations.push(
      "Add stress management routines such as mindfulness, breaks, or counseling.",
    );
  }

  if (systolicBP > 140) {
    score -= 7;
    recommendations.push(
      "Monitor blood pressure closely and consult a clinician for control strategies.",
    );
  } else if (systolicBP <= 120) {
    score += 2;
  }

  if (bloodSugar >= 126) {
    score -= 7;
    recommendations.push(
      "Review blood sugar control and discuss preventive care for diabetes risk.",
    );
  }

  if (cholesterol >= 240) {
    score -= 6;
    recommendations.push(
      "Work on cholesterol management through diet, activity, and medical guidance.",
    );
  }

  if (data.chronicDisease === "one") score -= 6;
  if (data.chronicDisease === "multiple") {
    score -= 12;
    recommendations.push(
      "Prioritize regular specialist follow-ups for chronic condition management.",
    );
  }

  if (data.familyHistory === "yes") score -= 5;
  if (data.checkups === "yes") score += 4;
  if (data.checkups === "sometimes") score += 1;
  if (data.checkups === "no") {
    score -= 4;
    recommendations.push(
      "Schedule preventive health checkups at regular intervals.",
    );
  }

  if (data.education === "higher") score += 2;
  if (data.incomeStability === "unstable") score -= 3;
  if (data.healthcareAccess === "good") score += 4;
  if (data.healthcareAccess === "limited") score -= 3;
  if (data.healthcareAccess === "poor") {
    score -= 6;
    recommendations.push(
      "Improve access to healthcare services and preventive consultations.",
    );
  }

  if (data.pollution === "high") {
    score -= 4;
    recommendations.push(
      "Limit pollution exposure where possible and use clean indoor air practices.",
    );
  }

  const clampedScore = Math.max(0, Math.min(100, Math.round(score)));

  let band = "Higher risk longevity profile";
  if (clampedScore >= 75) band = "Strong longevity profile";
  else if (clampedScore >= 55) band = "Moderate longevity profile";

  if (recommendations.length === 0) {
    recommendations.push(
      "Continue regular preventive care and maintain current healthy lifestyle habits.",
    );
  }

  return { clampedScore, band, recommendations: recommendations.slice(0, 5) };
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  errorMessage.textContent = "";

  if (!form.checkValidity()) {
    errorMessage.textContent =
      "Please complete all required fields correctly before analysis.";
    form.reportValidity();
    return;
  }

  const formData = new FormData(form);
  const data = Object.fromEntries(formData.entries());

  if (!data.consent) {
    errorMessage.textContent = "Consent is required to run this analysis.";
    return;
  }

  const { clampedScore, band, recommendations } = evaluateProfile(data);

  resultSummary.textContent = `${data.fullName}, age ${data.age}, from ${data.region}. This profile was analyzed using lifestyle, clinical, and social indicators.`;
  longevityBand.textContent = band;
  riskScore.textContent = `${clampedScore} / 100`;

  recommendationsList.innerHTML = "";
  recommendations.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    recommendationsList.appendChild(li);
  });

  resultCard.hidden = false;
  resultCard.scrollIntoView({ behavior: "smooth", block: "start" });
});

form.addEventListener("reset", () => {
  errorMessage.textContent = "";
  resultCard.hidden = true;
  recommendationsList.innerHTML = "";
});
