import { createBrowserRouter } from "react-router-dom";
import Root from "../routes/root"
import { LandingPage } from "../pages/LandingPage";
import { LeaderboardPage } from "../pages/LeaderboardPage";
import { UsersPage } from "../pages/UsersPage";
import { StandingsPage } from "../pages/StandingsPage";
import { PredictionViewPage } from "../pages/PredictionViewPage";

export const router = createBrowserRouter([
    {
        element: <Root />,
        children: [
            {
                path: "/",
                element: <LandingPage />,
            },
            {
                path: "/leaderboard",
                element: <LeaderboardPage />,
            },
            {
                path: "/users",
                element: <UsersPage />,
            },
            {
                path: "/users/:userId/predictions",
                element: <PredictionViewPage />,
            },
            {
                path: "/table",
                element: <StandingsPage />,
            }
        ],
    },
]);