import React, {useRef, useEffect, useState} from "react";
import useScreenSize from "../../../../../hooks/useScreenSize";

const PointsPopup = ({pointPopups}) => {
    const mydivRef = useRef(null);
    const [size, setSize] = useState({width: 0, height: 0})
    const middle = useScreenSize()

    useEffect(() => {
        if(!mydivRef.current)
            return

        const rect = mydivRef.current.getBoundingClientRect();
        setSize({
            width: (rect.width/2),
            height: (rect.height/2),
        })
    }, [mydivRef.current]);
    
    return (
        <div>
            {pointPopups.map(popup => {
                console.log(popup)

                return (
                    <div
                        ref={mydivRef}
                        id={popup.id}
                        className="popup absolute pointer-events-none point-popup"
                        style={{
                            position: "absolute",
                            left: (middle.middleScreen.x - size.width),
                            top: (middle.middleScreen.y - size.height),
                            transform: 'translate(-50%, -50%)',
                            textAlign: 'center',
                        }}
                    >
                        <div className="bg-slate-900/95 text-white px-3 py-2 rounded-lg border-2 border-yellow-500 shadow-lg min-w-max" style={{ marginTop: '-60px' }}>
                            <div className={`top-0 rounded-md ${popup.typeColor} whitespace-pre-line stroke-black`}>
                                <p>{popup.message}</p>
                            </div>
                            {popup.bonuses.map((bonus, idx) => (
                                <div key={idx} className="text-center text-green-400 font-bold text-sm">
                                    +{bonus.points} {bonus.label}
                                </div>
                            ))}
                            {popup.total > 0 && popup.bonuses.length > 0 && (
                                <div className="text-center text-yellow-400 font-bold text-base mt-1 pt-1 border-t border-yellow-500/30">
                                    Total: +{popup.total}
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    )
}

export default PointsPopup