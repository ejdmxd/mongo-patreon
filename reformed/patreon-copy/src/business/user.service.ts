import {User} from "../persistence/models/user.model";
import {UserDto} from "../api/controllers/user/user.dto";
import {ObjectId} from "mongodb";
import {Aircraft} from "../persistence/models/aircraft.model";

export const userService = {

    async searchByName(name: string) {
        return User.find({ name: {$regex: name, $options: 'i'}})
    },

    async getById(id: string) {
        return User.findById(id);
    },

    async getByEmail(email: string) {
        return User.findOne({email: email});
    },

    async getAll() {
        return User.find();
    },

    async createUser(dto: UserDto) {
        const user = new User({
            username: dto.username,
            email: dto.email,
            password: dto.roles,
        });
        return user.save();
    },

}