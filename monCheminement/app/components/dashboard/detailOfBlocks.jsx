import {useEffect, useState} from "react";
import {getCoursReussis, getOrientation, getPlannedCourses, getProgramId} from "~/utils/browserStorage.js";
import MessageBox from "~/components/common/messageBox.jsx";
import BlocCard from "~/components/dashboard/blocCard.jsx";

export default function DetailOfBlocks({selectedCourseCodes, isPlanning}) {

  const [mounted, setMounted] = useState(false);
  const [programId, setProgramId] = useState(null);
  const [orientationName, setOrientationName] = useState(null);
  const [completedCourses, setCompletedCourses] = useState([]);
  const [plannedCourses, setPlannedCourses] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [programDetails, setProgramDetails] = useState(null);
  const [blocs, setBlocs] = useState([]);
  const baseUrl = import.meta.env.VITE_BASE_URL;

  useEffect(() => {
    const programId = getProgramId();
    const orientationName = getOrientation();
    const completedCourses = getCoursReussis();
    const plannedCourses = getPlannedCourses();
    if (!programId) {
      console.error("Program ID not found in local storage.");
      return;
    }
    setProgramId(programId);
    setOrientationName(orientationName);
    setCompletedCourses(completedCourses);
    setPlannedCourses(plannedCourses);
    setMounted(true);
  }, []);

  useEffect(() => {
    const getProgramDetails = async () => {
      try {
        const res = await fetch(`${baseUrl}/planification/program/${programId}`);
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        const data = await res.json();
        const orientationTitle = orientationName || data.data.orientations[0]?.title;
        setOrientationName(orientationTitle);
        const manditoryBlocs = Array.isArray(data.data.blocsObligatoire) ? data.data.blocsObligatoire : [];
        const filteredOrientationBlocs = Array.isArray(data.data.orientations) ? data.data.orientations.filter((e) => orientationFilter(e.title, orientationTitle)) : [];
        const orientationBlocs = filteredOrientationBlocs.length > 0 ? filteredOrientationBlocs[0].blocs : [];

        console.log("selectedCourseCodes", selectedCourseCodes, plannedCourses)
        const newPlannedCourses = isPlanning?  plannedCourses.concat(selectedCourseCodes) : plannedCourses;
        console.log("DetailOfBlocks: newPlannedCourses", newPlannedCourses);
        setBlocs(addPlanifiedCoursesToBlocs(manditoryBlocs.concat(orientationBlocs), newPlannedCourses));
        setProgramDetails(data);
      } catch (error) {
        console.error("Error fetching program details:", error);
        setErrorMessage("Erreur lors de la récupération des détails du programme.");
      }
    };
    if (!mounted || !programId) {
      console.error("Program ID is not set. Cannot fetch program details.");
      return;
    }
    getProgramDetails();
  }, [programId, orientationName]);


  useEffect(() => {
    // make sure async process
    setPlannedCourses(prevPlannedCourses => {
      const updatedPlannedCourses = new Set([...prevPlannedCourses, ...selectedCourseCodes]);
      return Array.from(updatedPlannedCourses);
    });
    updateBlocsWithPlannedCourses(selectedCourseCodes, plannedCourses.concat(selectedCourseCodes));
  }, [selectedCourseCodes]);

  const addPlanifiedCoursesToBlocs = (blocs, plannedCourses) => {
    if (!blocs || blocs.length === 0) return [];

    return blocs.map(bloc => {
      const coursesInBloc = bloc.cours || [];
      const completedCredits = coursesInBloc.reduce((sum, course) => {
        return sum + (completedCourses.includes(course.code) ? course.credits : 0);
      }, 0);
      const plannedCredits = coursesInBloc.reduce((sum, course) => {
        return sum + (plannedCourses.includes(course.code) ? course.credits : 0);
      }, 0);

      return {
        ...bloc,
        completes: completedCredits,
        plannifier: plannedCredits
      };
    });
  }

  const orientationFilter = (title, targetTitle) => {
    return title.toLowerCase() == targetTitle.toLowerCase();
  }

  const updateBlocsWithPlannedCourses = (plannedCourses) => {
    setBlocs(prevBlocs => addPlanifiedCoursesToBlocs(prevBlocs, plannedCourses));
  }

  return (
      <>
        <div className={"h-full w-full"}>
          <div className={"h3 " + (isPlanning ? "hidden" : "")}>Détail des blocs ({programId})</div>
          <div >Orientation: {orientationName}</div>
          <div id={"blocs-container"}>
            {blocs.map((bloc, index) => (
              <BlocCard key={bloc.id} bloc={bloc} isPlanning={isPlanning} />
            ))}
          </div>

        </div>
        {errorMessage !== "" && (<MessageBox errorMessage={errorMessage} isErrorMessage={true}
                                            onClose={() => setErrorMessage("")} />)}
      </>
    );
}