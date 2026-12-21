import {Navigate, Outlet, useNavigate} from "react-router";
import "../ratingCourse/rating.css";

function Dashboard() {
    const navigate = useNavigate();
    
    return (
        <div className="dashboard-container w-full h-dvh ">

            <div className="dashboard-content flex flex-col w-full h-dvh ">

                <nav className="navigateur-dashboard">
                    <h2>Menu</h2>
                    <ul>
                            <li id="sessions-bouton"><button onClick={()=>navigate("/dashboard/myPlanification")}>Toutes les sessions</button></li>
                            <li id="planifier-bouton"><button onClick={()=>navigate("/dashboard/planification")}>Planifier</button></li>
                            <li id="visualiser-bouton"><button onClick={()=> navigate("/dashboard/visualisation")}>Visualiser</button></li>
                            <li id="evaluation-bouton"><button onClick={() => navigate("/dashboard/rateCourse")}>Évaluer un cours</button></li>
                            <li id="restaurer-bouton">Restaurer</li>
                            <li id="exporter-bouton">Exporter</li>
                            <li id="configurer-bouton"><button onClick={() => navigate("/profile/viewTranscript")}>Configurer</button></li>
                            <li id="fr-en-bouton">FR/EN</li>
                    </ul>
                </nav>

                <main className="flex-1">
                    <Outlet />
                </main>

                {/* Il me reste a faire les differentes sections du dashboard */}

            </div>


        </div>
    );
}

export default Dashboard;