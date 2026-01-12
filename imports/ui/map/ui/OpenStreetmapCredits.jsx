import React from 'react'

const OpenStreetmapCredits = () => {
    return(
        <div className="absolute bottom-5 right-0 text-xs" style={{backgroundColor: 'white', color: 'black'}}>
            Map data from <a style={{color: 'blue'}} href="https://www.openstreetmap.org/copyright/">OpenStreetMap</a>
        </div>
    )
}

export default OpenStreetmapCredits