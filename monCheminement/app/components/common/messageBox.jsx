import {faXmark} from "@fortawesome/free-solid-svg-icons";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";

export default function MessageBox({ errorMessage, isErrorMessage, onClose }) {
    const handleClose = () => {
        if (onClose) {
            onClose();
        }
    };
    return (
        <div className={`message-box h-10 ${isErrorMessage ? "error-message" : "info-message"}`}>
            <p className={isErrorMessage ? "text-red-500" : "text-blue-500"}>{errorMessage}</p>
            <div onClick={handleClose}>
                <FontAwesomeIcon icon={faXmark} style={isErrorMessage ? { color: "red" } : { color: "blue" }} />
            </div>
        </div>
    );
}