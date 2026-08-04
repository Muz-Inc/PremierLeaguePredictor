import { Outlet } from 'react-router-dom';
import { LandingNav } from '../components/Navigation/LandingNav';
import { HelpModal } from '../components/Shared/HelpModal';
import { useState } from 'react';

export default function Root() {
    const [showHelpModal, setShowHelpModal] = useState(false);
    return (
        <>
            <LandingNav setShowHelpModal={setShowHelpModal} />
            <HelpModal open={showHelpModal} onClose={() => setShowHelpModal(false)} />

            <main className="max-w-2xl mx-auto py-8 px-3 sm:py-12 sm:px-6">
                <section className="bg-slate-950 rounded-3xl border border-slate-800 p-6 shadow-xl">
                <Outlet />
                </section>
            </main>
        </>
    )
}