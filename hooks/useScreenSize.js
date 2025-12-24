import { useState, useEffect } from 'react';

const useMiddleScreen = () => {
    const [screenSize, setScreenSize] = useState({
        width: window.innerWidth,
        height: window.innerHeight,
    });

    const [middleScreen, setMiddleScreen] = useState({
        x: window.innerWidth/2,
        y: window.innerHeight/2,
    })

    useEffect(() => {
        const handleResize = () => {
            setScreenSize({
                width: window.innerWidth,
                height: window.innerHeight,
            });

            setMiddleScreen({
                x: window.innerWidth/2,
                y: window.innerHeight/2,
            })
        };

        window.addEventListener('resize', handleResize);

        // Clean up the event listener when the component unmounts
        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    return {screenSize, middleScreen};
};

export default useMiddleScreen;