import {Navigate, Outlet, useNavigate} from "react-router";
import "../ratingCourse/rating.css";

function Dashboard() {
    const navigate = useNavigate();
    
    return (
        <div className="dashboard-container w-full h-screen ">

            <div className="dashboard-content flex flex-col w-full h-full">

                <nav className="navigateur-dashboard flex flex-row items-baseline justify-around">
                    <div className={"font-bold text-xl w-20 px-2 h3"} onClick={()=>navigate("/dashboard")}>Menu</div>
                    <div className={"flex flex-row justify-end items-baseline gap-3 py-2 w-full  "} id={"menu"}>
                            <div className={"btn-menu"} id="sessions-bouton"><button onClick={()=>navigate("/dashboard/myPlanification")}>Toutes les sessions</button></div>
                            <div className={"btn-menu"} id="planifier-bouton"><button onClick={()=>navigate("/dashboard/planification")}>Planifier</button></div>
                            <div className={"btn-menu"} id="visualiser-bouton"><button onClick={()=> navigate("/dashboard/visualisation")}>Visualiser</button></div>
                            <div className={"btn-menu"} id="evaluation-bouton-menu"><button onClick={() => navigate("/dashboard/rateCourse")}>Évaluer un cours</button></div>
                            <div className={"btn-menu"} id="restaurer-bouton">Restaurer</div>
                            <div className={"btn-menu"} id="exporter-bouton">Exporter</div>
                            <div className={"btn-menu"} id="configurer-bouton"><button onClick={() => navigate("/profile/viewTranscript")}>Configurer</button></div>
                    </div>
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