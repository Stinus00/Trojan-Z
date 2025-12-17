import { Meteor } from 'meteor/meteor';

Meteor.methods({
    async checkEmailExists(email) {
        const user = await Meteor.users.findOneAsync({"emails.address": email});
        console.log('User found:', user);
        return !!user;
    },

    async 'roles.isAdmin'(userId) {
        console.log('UserId roles.isAdmin', userId);
        const adminUsers = await (await Roles.getUsersInRoleAsync("admin")).fetchAsync();
        console.log('Users in Admin', await adminUsers)

        return Roles.userIsInRoleAsync(userId, 'admin');
    },

    async getRolesUser(userId) {

    }
});
