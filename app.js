import {
  auth, db,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  doc, setDoc, getDoc
} from "./firebase.js";

let data = [];
let invest = 0;
let userId = null;

window.register = async function(){
  let email = email.value;
  let pass = password.value;

  let user = await createUserWithEmailAndPassword(auth,email,pass);
  userId = user.user.uid;

  await setDoc(doc(db,"users",userId),{
    data:[],
    invest:0
  });

  enterApp();
}

window.login = async function(){
  let email = email.value;
  let pass = password.value;

  let user = await signInWithEmailAndPassword(auth,email,pass);
  userId = user.user.uid;

  let snap = await getDoc(doc(db,"users",userId));

  if(snap.exists()){
    data = snap.data().data;
    invest = snap.data().invest;
  }

  enterApp();
}

function enterApp(){
  document.getElementById("login").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");
  render();
}

window.add = function(type){
  let amount = Number(document.getElementById("amount").value);
  let category = document.getElementById("category").value;

  data.push({type,amount,category});
  save();
  render();
}

function balance(){
  return data.reduce((a,t)=>{
    return t.type==="income"?a+t.amount:a-t.amount;
  },0);
}

window.simulateInvest = function(){
  invest += Math.floor(Math.random()*100);
  save();
  render();
}

function save(){
  setDoc(doc(db,"users",userId),{
    data,
    invest
  });
}

function render(){
  document.getElementById("balance").innerText = balance()+" $";
  document.getElementById("investValue").innerText = invest+" $";

  let ctx = document.getElementById("chart");

  new Chart(ctx,{
    type:"bar",
    data:{
      labels:["Balance","Invest"],
      datasets:[{
        data:[balance(),invest]
      }]
    }
  });
}