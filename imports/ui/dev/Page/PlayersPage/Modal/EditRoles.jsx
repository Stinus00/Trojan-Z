import React, {useEffect, useState} from 'react'
import MapZone from "../../ZonesPage/Modal/MapZone";
import {ROLECOLORS, ROLES} from "../../../../../api/accounts/enums";

const EditRoles = ({player, setEditPlayer, updateRoles}) => {
    const [roles, setRoles] = useState([]);
    const editPlayerRoleModal = document.getElementById('edit_player_roles_modal');

    const close = () => {
        setEditPlayer(null)
        editPlayerRoleModal.close()
    }
    const submit = e => {
        e.preventDefault()
        editPlayerRoleModal.close()

        updateRoles(player, roles)
    }

    useEffect(() => {
        if(player)
            setRoles(player.roles)
    }, [player]);

    useEffect(() => {
        if(roles)
            console.log('Roles -----', roles)
    }, [roles]);

    const roleKeys = Object.keys(ROLES)
    const roleColor = (key) => {
        if(checkRolesInclude(key))
            return ROLECOLORS[key]
        return ROLECOLORS.INACTIVE
    }
    const checkRolesInclude = (key) => {
        return roles.includes(ROLES[key])
    }
    const changeRoleState = (key) => {
        const array = []
        for (let i = 0; i < roles.length; i++) {
            array.push(roles[i])
        }

        const index = array.indexOf(ROLES[key]);
        if (index > -1) {
            array.splice(index, 1);
        } else {
            array.push(ROLES[key])
        }

        setRoles(array)
    }

    if(!player)
        return

    return (
        <dialog id="edit_player_roles_modal" className="modal modal-bottom sm:modal-middle" onSubmit={e => submit(e)}>
            <form className="modal-box">
                <h3 className="text-lg font-bold">Hello!</h3>
                <p className="py-4">Press ESC key or click the button below to close</p>

                <fieldset className="modal-box">
                    <div>
                        <h4 className="text-lg font-bold">{player.username}</h4>
                        <h4>{player.email}</h4>
                        <p> Roles </p>
                        <div>{roleKeys.map((roleKey) => (
                            <button type="button" value={roleKey} style={{cursor: 'pointer'}} className={`badge mr-1 badge-soft badge-outline 
                            ${roleColor(roleKey)}`}
                            onClick={() => changeRoleState(roleKey)}>
                                {checkRolesInclude(roleKey) ? 'x' : '+'} {ROLES[roleKey]}
                            </button>
                        ))}
                        </div>

                    </div>
                </fieldset>

                <div className="modal-action">
                    <button className="btn" type="submit">Edit</button>
                    <button className="btn" type="button" onClick={close}>Close</button>
                </div>
            </form>
        </dialog>
    )
}

export default EditRoles