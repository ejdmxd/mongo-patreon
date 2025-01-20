import {User} from "../persistence/models/user.model";
import {UserDto} from "../api/controllers/user/user.dto";

export const userService = {
    async searchByName(name: string) {
        return User.find({ name: {$regex: name, $options: 'i'}})
    },

    async getById(id: string) {
        return User.findById(id);
    },

    async createUser(dto: UserDto) {
        const user = new User({
            username: dto.username,
            email: dto.email,
            password: dto.password,
        });
        return user.save();
    },

    async findByEmail(email: string) {
        return User.findOne({ email });
    }

}
