"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {createClient} from "@/lib/supabase/client";
export default function LoginForm(){
 const [email,setEmail]=useState(""),[password,setPassword]=useState(""),[mode,setMode]=useState<"signin"|"signup">("signin"),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 const router=useRouter();
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setMessage("");const supabase=createClient();try{
  if(mode==="signup"){const {data,error}=await supabase.auth.signUp({email,password});if(error)throw error;if(!data.session){setMessage("Account created. Check your email to confirm it, then sign in.");setMode("signin");return;}}
  else{const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;}
  router.push("/");router.refresh();
 }catch(err){setMessage(err instanceof Error?err.message:"Authentication failed.")}finally{setBusy(false)}}
 return <form className="authForm" onSubmit={submit}><h1>{mode==="signin"?"Welcome back":"Create your private account"}</h1><p className="muted">Your uploaded study documents stay inside your own account.</p><label htmlFor="email">Email</label><input className="input" id="email" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/><label htmlFor="password">Password</label><input className="input" id="password" type="password" autoComplete={mode==="signin"?"current-password":"new-password"} minLength={8} required value={password} onChange={e=>setPassword(e.target.value)}/><button className="btn" type="submit" disabled={busy}>{busy?"Please wait…":mode==="signin"?"Sign in":"Create account"}</button>{message&&<p className="notice" role="status">{message}</p>}<button type="button" className="textBtn" onClick={()=>{setMode(mode==="signin"?"signup":"signin");setMessage("")}}>{mode==="signin"?"New here? Create an account":"Already have an account? Sign in"}</button></form>
}
