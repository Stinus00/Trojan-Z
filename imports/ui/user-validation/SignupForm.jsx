import { Accounts} from 'meteor/accounts-base';
import { Meteor } from 'meteor/meteor';
import { Tracker } from 'meteor/tracker'
import React, {useEffect, useState} from 'react';
import { useNavigate } from 'react-router-dom';
// import '/imports/styling/Login.css'

const errorSample = new Object({
    errorCode: '',
    errorString: ''
})

export const SignupForm = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordAgain, setPasswordAgain] = useState('');

    const [error, setError] = useState(errorSample);

    const navigate = useNavigate();

    const checkEmail = async (email) => {

        const exists = await Meteor.callAsync('checkEmailExists', email)

        console.log("exists:", exists)

        return exists
    }

    useEffect(() => {
        const userId = Meteor.userId()
        if (userId) {
            navigate('/map');
        }
    }, []);

    const submit = async e => {
        try {
            e.preventDefault();

            if (password !== passwordAgain)
                throw new Meteor.Error('password-not-same', 'Password is not the same');

            // if(Accounts.findUserByUsername(username))
            //     throw new Meteor.Error('username-in-use', 'This username is already in use.');

            if(await checkEmail(email) === true)
            {
                throw new Meteor.Error('email-exists', 'Email already exists');
            }

            Accounts.createUser({
                username: username,
                email: email,
                password: password,
            });

            Meteor.loginWithPassword({email: email}, password, (error) => {
                if (error) {
                    console.log(error.reason);
                    setNewError(error);

                } else {
                    Meteor.call('getPlayerById', (error, result) => {
                        if(error) {
                            console.log(error.reason);
                        }
                        else
                        {
                            const storeUser = {
                                username: result.username,
                                team: result.team,
                            }

                            localStorage.setItem('userInfo', JSON.stringify(storeUser));
                            localStorage.setItem('next-round', JSON.stringify(result.nextRoundId !== null && result.nextRoundId !== undefined))

                            console.log("You logged in successfully")

                            navigate('/map');
                        }
                    })
                }
            })
        } catch (err) {
            setNewError(err);
        }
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
                <h2 className="text-2xl font-bold mb-6 text-center">Sign Up</h2>

                <form   className="space-y-4"
                        onSubmit={submit}>
                    <div>
                        <label className="block text-sm font-medium mb-1">Username</label>
                        <input
                            type="text"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                            placeholder="YourUsername"
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Email</label>
                        <div className="tooltip tooltip-open tooltip-error w-full" data-tip={error.errorCode === 'email-exists' ? error.errorString : ''}>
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
                        <div className="tooltip tooltip-open tooltip-error w-full" data-tip={error.errorCode === 'password-not-same' ? error.errorString : ''}>
                            <input
                                type="password"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                                placeholder="••••••••"
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Password Again</label>
                        <input
                            type="password"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                            placeholder="••••••••"
                            onChange={(e) => setPasswordAgain(e.target.value)}
                        />
                    </div>

                    <button
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-lg transition-colors cursor-pointer"
                        type="submit">
                        Sign Up
                    </button>
                </form>

                <div className="mt-6 text-center text-sm ">
                    Already have an account?
                    <a href="/" className="text-indigo-600 hover:text-indigo-500 font-medium"> Log in</a>
                </div>
            </div>
        </div>
    );
};