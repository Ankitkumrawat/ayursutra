document.getElementById("dosha-form").addEventListener("submit", function(e) {
  e.preventDefault();

  let climate = document.getElementById("climate").value;
  let sleep = document.getElementById("sleep").value;
  let digestion = document.getElementById("digestion").value;
  let stress = document.getElementById("stress").value;

  // Simple rule-based scoring system
  let vata = 0, pitta = 0, kapha = 0;

  // Climate
  if (climate === "cold") vata++;
  if (climate === "hot") pitta++;
  if (climate === "moderate") kapha++;

  // Sleep
  if (sleep === "light") vata++;
  if (sleep === "deep") kapha++;
  if (sleep === "moderate") pitta++;

  // Digestion
  if (digestion === "fast") pitta++;
  if (digestion === "slow") kapha++;
  if (digestion === "variable") vata++;

  // Stress
  if (stress === "anxious") vata++;
  if (stress === "angry") pitta++;
  if (stress === "calm") kapha++;

  // Find dominant dosha
  let max = Math.max(vata, pitta, kapha);
  let resultText = "";

  if (max === vata) resultText = "⚡ Your dominant Dosha is: VATA (air & space) – active, creative, but prone to anxiety.";
  else if (max === pitta) resultText = "🔥 Your dominant Dosha is: PITTA (fire & water) – focused, strong digestion, but prone to anger.";
  else resultText = "🌱 Your dominant Dosha is: KAPHA (earth & water) – calm, strong endurance, but prone to sluggishness.";

  document.getElementById("result").innerText = resultText;
});