import { initializeApp } from "https://www.gstatic.com/firebasejs/9.20.0/firebase-app.js";
import { getDatabase, ref, push, onValue, update } from "https://www.gstatic.com/firebasejs/9.20.0/firebase-database.js";

// Firebase configuration
const firebaseConfig = {
  databaseURL: "https://lunchvote-b0b38-default-rtdb.asia-southeast1.firebasedatabase.app/"
};
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const placesRef = ref(database, "places");

// Page Elements
const placeForm = document.getElementById('placeForm');
const placesList = document.getElementById('placesList');
const placeInput = document.getElementById('placeInput');
const leadingPlaceDisplay = document.getElementById('leadingPlace');

// Event listener for form submission
placeForm.addEventListener('submit', function(e) {
  e.preventDefault();
  const place = placeInput.value.trim();
  if (place) {
    push(placesRef, { name: place, votes: 0 });
    placeInput.value = '';
  }
});

// Listen for changes in the database
onValue(placesRef, function(snapshot) {
  placesList.innerHTML = '';
  const data = snapshot.val();
  let places = [];
  if (data) {
    places = Object.entries(data).map(([key, value]) => ({ id: key, ...value }));
  }

  // Display places
  places.forEach(place => {
    const li = document.createElement('li');
    li.textContent = `${place.name} (${place.votes} votes)`;
    li.addEventListener('click', () => {
      // Increment votes
      const placeRef = ref(database, `places/${place.id}`);
      update(placeRef, { votes: place.votes + 1 });
    });
    placesList.appendChild(li);
  });

  // Calculate leading place
  if (places.length > 0) {
    const leading = places.reduce((prev, current) => (prev.votes > current.votes) ? prev : current);
    leadingPlaceDisplay.textContent = `Leading: ${leading.name} with ${leading.votes} votes`;
  } else {
    leadingPlaceDisplay.textContent = '';
  }
});