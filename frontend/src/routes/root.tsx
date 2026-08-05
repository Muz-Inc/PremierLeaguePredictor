import { Outlet } from 'react-router-dom';
import { LandingNav } from '../components/Navigation/LandingNav';
import { HelpModal } from '../components/Shared/HelpModal';
import { useState } from 'react';
import { useUserContext } from '../context/UserContext';
import { SignInPage } from '../components/Shared/SignInPage';
export default function Root() {
    const [showHelpModal, setShowHelpModal] = useState(false);
    const { isSignedIn } = useUserContext();
    return (
        <>
            {isSignedIn ?
                <>
                    <LandingNav setShowHelpModal={setShowHelpModal} />
                    <HelpModal open={showHelpModal} onClose={() => setShowHelpModal(false)} />
                    <main className="max-w-2xl mx-auto py-8 px-3 sm:py-12 sm:px-6">

                        <Outlet />

                    </main>
                </>
                :
                <SignInPage />
            }
        </>
    )
}