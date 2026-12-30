import { initializeApp } from "firebase/app";
import{getAuth,GoogleAuthProvider} from "firebase/auth"

const firebaseConfig = {
  apiKey:import.meta.env.VITE_FIREBASE_APIKEY ,
  authDomain: "authexamnotes-b8626.firebaseapp.com",
  projectId: "authexamnotes-b8626",
  storageBucket: "authexamnotes-b8626.firebasestorage.app",
  messagingSenderId: "1067997618027",
  appId: "1:1067997618027:web:c4ec70bacf613e188a362e"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth=getAuth(app)

const provider=new GoogleAuthProvider()

export{auth,provider}