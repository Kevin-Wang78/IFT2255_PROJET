
import "./common.css"
import {useEffect, useState} from "react";

export default function DropdownList({ dataList, titleText, dropdownId, valueAttribute, textAttribute, defaultValue, handleDropdownSelect }) {

    const baseClassList = "overflow-auto max-h-4/5 flex flex-col items-start border-box absolute bg-neutral-200 text-start";

    const handleSelect = (selectedValue) => {
        if (handleDropdownSelect) {
            handleDropdownSelect(selectedValue);
        }
    }

    return (
        <div id={dropdownId} className={baseClassList}>
            {dataList && dataList.map((item, index) => (
                <div key={index} value={item[valueAttribute]} className={"dropdown-option"}
                     onClick={() => handleSelect(item[valueAttribute])}>
                    {item[textAttribute]}
                </div>
            ))}
        </div>

    )
}