// Import Firebase SDKs
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.6.2/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/9.6.2/firebase-analytics.js";
import { getAuth, onAuthStateChanged, signOut, GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/9.6.2/firebase-auth.js";
import { getFirestore, collection, doc, setDoc, updateDoc, onSnapshot, serverTimestamp, deleteDoc } from "https://www.gstatic.com/firebasejs/9.6.2/firebase-firestore.js";

// Your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyCzwjjJLPDXszDkvqueliltQsh_lKJBbOA",
  authDomain: "qrcode-30456.firebaseapp.com",
  projectId: "qrcode-30456",
  storageBucket: "qrcode-30456.firebasestorage.app",
  messagingSenderId: "298824356908",
  appId: "1:298824356908:web:ebe38cefd44f48127d6d89",
  measurementId: "G-XTXHEMP4QV"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth();
const db = getFirestore(app);

// Auth state check
onAuthStateChanged(auth, (user) => {
  if (!user) window.location = "login.html";
});

// QR Scanner setup
const html5QrCode = new Html5Qrcode("reader");

Html5Qrcode.getCameras().then(devices => {
  if (devices && devices.length) {
    html5QrCode.start(
      { facingMode: "environment" },
      { fps: 10, qrbox: 250 },
      qrCodeMessage => {
        try {
          let item = JSON.parse(qrCodeMessage);
          saveItem(item);
        } catch (e) {
          alert("Invalid QR format");
        }
      }
    );
  }
});

// Save scanned item to Firestore
async function saveItem(item) {
  await setDoc(doc(db, "inventory", item.code), {
    ...item,
    timestamp: serverTimestamp()
  });
}

// Load inventory in real-time
function loadItems() {
  onSnapshot(collection(db, "inventory"), snapshot => {
    const tbody = document.getElementById("tableBody");
    tbody.innerHTML = "";

    snapshot.forEach(docSnap => {
      let data = docSnap.data();
      let row = `
        <tr>
          <td>${data.code}</td>
          <td contenteditable onblur="edit('${data.code}', 'item', this.innerText)">${data.item}</td>
          <td contenteditable onblur="edit('${data.code}', 'qty', this.innerText)">${data.qty}</td>
          <td contenteditable onblur="edit('${data.code}', 'category', this.innerText)">${data.category}</td>
          <td contenteditable onblur="edit('${data.code}', 'location', this.innerText)">${data.location}</td>
          <td><button onclick="deleteItem('${data.code}')">Delete</button></td>
        </tr>
      `;
      tbody.innerHTML += row;
    });
  });
}
loadItems();

// Edit an item field
async function edit(code, field, value) {
  await updateDoc(doc(db, "inventory", code), {
    [field]: value
  });
}

// Delete an item
async function deleteItem(code) {
  if (confirm("Delete item?")) {
    await deleteDoc(doc(db, "inventory", code));
  }
}

// Logout
function logout() {
  signOut(auth).then(() => window.location = "login.html");
}
