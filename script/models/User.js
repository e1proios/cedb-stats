/**
 * @typedef {Object} User
 * @property {string} name
 * @property {string} avatar
 * @property {number} points
 * @property {number} cr
 */
export default class User {
  constructor(userData, ldb) {
    this.name = userData.displayName,
    this.avatar = userData.avatar,
    this.points = ldb.points;
    this.cr = ldb.cr;
  }
}
