import { Meteor } from 'meteor/meteor';
import '/imports/api/players/publications';
import '/imports/api/players/collection';
import '/imports/api/players/methods';
import '/imports/api/battles/publications';
import '/imports/api/battles/collection';
import '/imports/api/battles/methods';
import '/imports/api/zones/publications';
import '/imports/api/zones/collection';
import '/imports/api/zones/methods';
import '/imports/api/visited_zones/publications'
import '/imports/api/visited_zones/collection'
import '/imports/api/visited_zones/methods'
import '/imports/api/drones/publications'
import '/imports/api/drones/collection'
import '/imports/api/drones/methods'
import '/imports/api/accounts/methods';
import './accounts';

import {initializeDatabase} from "./initializeData";

Meteor.startup(async () => {
  await initializeDatabase()
  await console.log("Server started.");
});
