import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faXmark} from "@fortawesome/free-solid-svg-icons";


export default function Popup({content, isOpen, closePopup})  {
    if (!isOpen) return null;

    return (
        <div className="modal" onClick={closePopup}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="close" onClick={closePopup}>
                    <FontAwesomeIcon icon={faXmark} />
                </div>
                {content}
            </div>
        </div>
    )
}