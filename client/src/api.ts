import axios from 'axios';

export interface Shot {
    shot_made_flag: number;
    action_type: string;
    shot_distance: number;
    shot_zone_basic: string;
    loc_x: number;
    loc_y: number;
}

export interface Player {
    id: number;
    name: string;
    season: string;
    shots: Shot[];
}

interface PlayerResponse {
    player_id: number;
    player_name: string;
    season: string;
    shot_data: {
        SHOT_MADE_FLAG: number;
        ACTION_TYPE: string;
        SHOT_DISTANCE: number;
        SHOT_ZONE_BASIC: string;
        LOC_X: number;
        LOC_Y: number;
    }[];
}

const api = axios.create({
    baseURL: 'http://127.0.0.1:5000/api', // Replace with your API base URL
    headers: {
        'Content-Type': 'application/json',
    },
});

export const getPlayer = async (signal?: AbortSignal): Promise<Player> => {
    try {
        const response = await api.get<PlayerResponse>('/player', { signal });
        const data = response.data;

        return {
            id: data.player_id,
            name: data.player_name,
            season: data.season,
            shots: data.shot_data.map((shot) => ({
                shot_made_flag: shot.SHOT_MADE_FLAG,
                action_type: shot.ACTION_TYPE,
                shot_distance: shot.SHOT_DISTANCE,
                shot_zone_basic: shot.SHOT_ZONE_BASIC,
                loc_x: shot.LOC_X,
                loc_y: shot.LOC_Y,
            })),
        };
    }
    catch (error) {
        if (axios.isCancel(error)) {
            throw error;
        }
        console.error('Error fetching player data:', error);
        throw error;
    }
};