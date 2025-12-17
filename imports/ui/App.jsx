import React from 'react';
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { Info } from './Info.jsx';
import { PageNotFound } from "./extras/PageNotFound";
import { MapboxMap } from "./map/Map";
import {LoginForm} from "./user-validation/LoginForm";
import {SignupForm} from "./user-validation/SignupForm";
import DevPage from "./dev/DevPage";

export const App = () => (

    <BrowserRouter>
        <Routes>
            <Route path="/" element={<LoginForm />} />
            <Route path="/signup" element={<SignupForm />} />
            <Route path="/info" element={<Info />} />
            <Route path="/map" element={<MapboxMap />} />
            <Route path="/dev" element={<DevPage />} />
            <Route path="*" element={<PageNotFound />} />
        </Routes>
    </BrowserRouter>
);
