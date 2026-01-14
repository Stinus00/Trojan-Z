import React, {useState, useEffect} from 'react';
import { Roles } from 'meteor/roles'
import { useTracker } from 'meteor/react-meteor-data';
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { Info } from './Info.jsx';
import { PageNotFound } from "./extras/PageNotFound";
import { MapboxMap } from "./map/Map";
import {LoginForm} from "./user-validation/LoginForm";
import {SignupForm} from "./user-validation/SignupForm";
import DevPage from "./dev/DevPage";
import TestFetchOpenStreetMapAPI from "./dev/Page/TestFetchOpenStreetMapAPI";

export const App = () => {

    const [isAdmin, setIsAdmin] = useState(false)

    useEffect(() => {
        userChanged()
    }, []);

    function userChanged() {
        Meteor.call('roles.isAdmin', (err, res) => {
            if(err)
                console.error(err)
            else
            {
                setIsAdmin(res)
                console.log(res)
            }
        });
    }


    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<LoginForm userChanged={userChanged}/>}/>
                <Route path="/signup" element={<SignupForm/>}/>
                <Route path="/info" element={<Info/>}/>
                <Route path="/map" element={<MapboxMap isAdmin={isAdmin}/>}/>
                {isAdmin &&
                    <>
                        <Route path="/dev" element={<DevPage/>}/>
                        <Route path="/testAPI/locations" element={<TestFetchOpenStreetMapAPI/>}/>
                    </>
                }
                <Route path="*" element={<PageNotFound/>}/>
            </Routes>
        </BrowserRouter>
    )
}

