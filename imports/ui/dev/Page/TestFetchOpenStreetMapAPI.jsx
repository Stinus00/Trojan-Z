import React, { useState, useEffect } from 'react';

const Fetch = () => {

    const [locations, setLocations] = useState([])
    const [selected, setSelected] = useState(null)
    const [loading, setLoading] = useState(false)

    const disinfectionQuery = `
        [out:json][timeout:10];

        // Get the administrative area
        area["name"="Weert"]->.searchArea;
        
        // Query inside the area
        (
            nwr["building"="church"](area.searchArea);
        );
        
        out center;

    `;
    const resupplyQuery = `
        [out:json][timeout:10];
        
        // Get the administrative area
        area["name"="Weert"]->.searchArea;
        
        // Query inside the area
        (
            nwr["shop"="supermarket"](area.searchArea);
        );
        out center;
    `;
    const dropOffQuery = `
        [out:json][timeout:10];
        
        // Get the administrative area
        area["name"="Weert"]->.searchArea;
        
        // Query inside the area
        (
            nwr["leisure"="park"](area.searchArea);
            nwr["leisure"="playground"](area.searchArea);
        );
        out center;
    `;

    const [error, setError] = useState('')

    const TYPE = Object.freeze({
        DISINFECTION: disinfectionQuery,
        DROPOFF: dropOffQuery,
        RESUPPLY: resupplyQuery,
    });

    function fetchData() {
        setLoading(true)

        fetch("https://overpass-api.de/api/interpreter", {
            method: "POST",
            body: selected
        })
            .then((res) => {
                console.log(res)
                if(res.status !== 200)
                    throw new Meteor.Error(res.status, res.statusText)
                setError('');
                return res.json()
            })
            .then((data) => {
                console.log(data)
                console.log(data.elements)
                setLoading(false)
                setLocations(data.elements)
            })
            .catch((error) => {
                console.log(error)
                setError(error)
            })
    }

    useEffect(() => {
        setLocations([])
        fetchData()
    }, [selected]);

    useEffect(() => {
        console.log(error)
        if(error.error === 504)
        {
            console.log('Retrying Data Fetch')
            fetchData()
        }
        setLoading(false)
    }, [error]);

    return (
        <div>
            <div className="navbar bg-base-100 shadow-sm"
                 style={{position: 'sticky', top: 0}}
            >
                <a className="btn btn-ghost text-xl">daisyUI</a>
                <select defaultValue="Pick a query" className="select" onChange={e => setSelected(e.target.value)}>
                    <option disabled={true}>Pick a query</option>
                    <option value={TYPE.DISINFECTION} >Disinfection Zones</option>
                    <option value={TYPE.RESUPPLY}>Resupply Zones</option>
                    <option value={TYPE.DROPOFF}>Drop-off Zones</option>
                </select>
            </div>
            <div className="flex">
                <div className="w-200">
                    {
                        loading &&
                        <p className="text-lg"><span className="loading loading-spinner loading-md ml-4"/> Loading Data</p>
                    }
                    <div>
                        {locations.map((location) => (
                                <div key={location.id}>
                                <pre className="text-balance">
                                    {JSON.stringify(location, null, 4)}
                                </pre>
                                </div>
                            )
                        )}
                    </div>
                    {error !== '' &&
                        <div className="ml-8" style={{color: "#fd2c2c"}}>
                            <p className="text-2xl">ERROR</p>
                            <p className="text-xl">{error.toString()}</p>
                            {!selected && <p>No Query Selected</p>}
                            {error.error === 504 &&
                                <p><span className="loading loading-spinner loading-md"/> Retrying</p>}
                            <pre>
                                {JSON.stringify(error, null, 4)}
                            </pre>
                        </div>
                    }
                </div>
                <div className="mockup-code w-200 h-full right-px mr-4">
                  <pre
                      data-prefix="~">
                      <b>QUERY</b>
                      <code>
                          {selected}
                      </code>
                  </pre>
                </div>
            </div>
        </div>
    );
};
export default Fetch;