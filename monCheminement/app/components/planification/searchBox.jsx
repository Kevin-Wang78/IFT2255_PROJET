import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import * as byPrefixAndName from "@fortawesome/free-solid-svg-icons";
import {faMagnifyingGlass} from "@fortawesome/free-solid-svg-icons";

const handleOnFocus = (e) => {
    e.target.placeholder = "";
    e.addclass("border-blue-500");
}

const handleOnBlur = (e) => {
    e.target.placeholder = "  Rechercher un cours";
}

export default function SearchBox({onSearch}) {
    return (
        <div className="flex flex-row items-center justify-between border-2 border-gray-300 rounded-2xl w-full mx-2">
            <input type="text" placeholder="  Rechercher un cours" className="w-full h-8 px-2"
                   onChange={(e) => onSearch(e.target.value)}
                   onFocus={handleOnFocus}
                   onBlur={handleOnBlur}
            />
            <FontAwesomeIcon icon={faMagnifyingGlass} className={"h-8 px-2"} onClick={() => onSearch()} />
        </div>
    )
}