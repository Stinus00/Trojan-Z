import { Meteor } from 'meteor/meteor';
import { Tracker } from 'meteor/tracker'
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// import '/imports/styling/Login.css'

const errorSample = new Object({
    errorCode: '',
    errorString: ''
})

export const LoginForm = () => {

    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const [error, setError] = useState(errorSample);

    const navigate = useNavigate();

    useEffect(() => {
        const userId = Meteor.userId()
        if (userId) {
            navigate('/map');
        }
    }, []);

    const submit = e => {
        e.preventDefault();

        Meteor.loginWithPassword({email: email}, password, (error) => {
            if(error){
                console.log(error.reason);
                setNewError(error)
            } else {
                Meteor.call('getPlayerById', (error, result) => {
                    if(error) {
                        console.log(error.reason);
                        setPassword('')
                        setNewError(error)
                    } else {
                        const storeUser = {
                            username: result.username,
                            team: result.team,
                        }

                        console.log('login result', result)

                        localStorage.setItem('userInfo', JSON.stringify(storeUser));
                        localStorage.setItem('next-round', JSON.stringify(result.nextRoundId !== null && result.nextRoundId !== undefined))
                    }
                })

                console.log("You logged in successfully")

                navigate('/map');
            };
        })
    };

    function setNewError(err) {
        const Error = new Object({
            errorCode: err.error,
            errorString: err.reason
        })

        console.log(err)
        setError(Error)
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="max-w-md w-full rounded-xl shadow-lg dark:shadow-black p-8">
                <h2 className="text-2xl font-bold mb-6 text-center">Sign In</h2>

                <form className="space-y-4"
                      onSubmit={submit}>
                    <div>
                        <label className="block text-sm font-medium mb-1">Email</label>
                        <div className="tooltip tooltip-open tooltip-error w-full"
                             data-tip={error.errorString}>
                            <input
                                type="email"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                                placeholder="your@email.com"
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Password</label>
                        <input
                            type="password"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                            placeholder="••••••••"
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <div className="flex items-center justify-between">
                        <label className="flex items-center">
                            <input type="checkbox" className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"/>
                            <span className="ml-2 text-sm">Remember me</span>
                        </label>
                        <a href="#" className="text-sm text-indigo-600 hover:text-indigo-500">Forgot password?</a>
                    </div>

                    <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-lg transition-colors cursor-pointer"
                            type="submit">
                        Sign In
                    </button>
                </form>

                <div className="mt-6 text-center text-sm">
                    Don't have an account?
                    <a href="/signup" className="text-indigo-600 hover:text-indigo-500 font-medium"> Sign up</a>
                </div>
            </div>
        </div>
    );
};