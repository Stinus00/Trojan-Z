import { Meteor } from 'meteor/meteor';

Meteor.methods({
    adminOnly() {
        if (!this.userId || !Roles.userIsInRole(this.userId, 'admin')) {
            throw new Meteor.Error('not-authorized');
        }
    },

    async checkEmailExists(email) {
        const user = await Meteor.users.findOneAsync({"emails.address": email});
        console.log('User found:', user);
        return !!user;
    },

    async 'roles.isAdmin'() {
        const userId = Meteor.userId()
        console.log('UserId roles.isAdmin', userId);
        const adminUsers = await (await Roles.getUsersInRoleAsync("admin")).fetchAsync();
        console.log('Users in Admin', await adminUsers)

        return Roles.userIsInRoleAsync(userId, 'admin');
    },
});

export async function adminOnly() {
    const isAdmin = await Roles.userIsInRoleAsync(Meteor.userId(), 'admin')
    console.log(isAdmin)

    if (!Meteor.userId() || !isAdmin) {
        throw new Meteor.Error('not-authorized')
    }
}
