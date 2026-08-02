import { SignInButton } from '@clerk/clerk-react';

export const SignInPage = () => (
  <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6">
    <div className="max-w-xl text-center bg-slate-950 border border-slate-800 rounded-3xl p-8 shadow-xl">
      <h1 className="text-3xl font-bold text-emerald-400 mb-4">Premier League Predictor</h1>
      <p className="text-slate-300 mb-6">
        Please sign in with Clerk to view and save your predictions.
      </p>
      <SignInButton mode="modal">
        <button className="px-6 py-3 rounded-xl bg-emerald-500 text-slate-950 font-semibold hover:bg-emerald-400 transition">
          Sign in
        </button>
      </SignInButton>
    </div>
  </div>
);
