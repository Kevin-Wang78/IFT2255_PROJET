import "./common.css";

export default function Button({onClick, children, classNames}) {
    return (
        <>
            <button onClick={onClick} className={classNames}>{children}</button>
        </>
    )
}