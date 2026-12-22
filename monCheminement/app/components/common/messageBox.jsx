import {faXmark} from "@fortawesome/free-solid-svg-icons";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import "./common.css";

export default function MessageBox({ errorMessage, isErrorMessage, onClose }) {
    const handleClose = () => {
        if (onClose) {
            onClose();
        }
    };
    return (
        <div className={`message-box ${isErrorMessage ? "error-message" : "info-message"}`}>
            <p className={isErrorMessage ? "text-red-500" : "text-blue-500"}>{errorMessage}</p>
            <div className={"message-close"} onClick={handleClose}>
                <FontAwesomeIcon icon={faXmark} style={isErrorMessage ? { color: "red" } : { color: "blue" }} />
            </div>
        </div>
    );
}