import axios from 'axios';

export interface Shot {
    shot_made_flag: number;
    action_type: string;
    shot_distance: number;
    shot_zone_basic: string;
    loc_x: number;
    loc_y: number;
}

export interface PlayerStats {
    season: string;
    points: number;
    assists: number;
    rebounds: number;
    field_goal_pct: number;
    three_point_pct: number;
    steals: number;
    blocks: number;
    turnovers: number;
    minutes: number;
    three_point_attempts: number;
    field_goal_attempts: number;
    two_point_attempts: number;
    free_throw_pct: number;
}

export interface Player {
    id: number;
    name: string;
    season: string;
    stats: PlayerStats[];
    team_name: string;
    playerStats: PlayerStats[];
    shots: Shot[];
}

interface PlayerResponse {
    team_abbr: string;
    player_id: number;
    player_name: string;
    season: string;
    player_stats: {
        SEASON: string;
        PTS: number;
        AST: number;
        REB: number;
        FG_PCT: number;
        FG3_PCT: number;
        STL: number;
        BLK: number;
        TOV: number;
        MIN: number;
        FGA: number;
        FG3A: number;
        FG2A: number;
        FT_PCT: number;
    }[];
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

        const stats = data.player_stats.map((stat) => ({
            season: stat.SEASON,
            points: stat.PTS,
            assists: stat.AST,
            rebounds: stat.REB,
            field_goal_pct: stat.FG_PCT,
            three_point_pct: stat.FG3_PCT,
            steals: stat.STL,
            blocks: stat.BLK,
            turnovers: stat.TOV,
            minutes: stat.MIN,
            three_point_attempts: stat.FG3A,
            field_goal_attempts: stat.FGA,
            two_point_attempts: stat.FG2A,
            free_throw_pct: stat.FT_PCT,
        }));

        return {
            team_name: data.team_abbr,
            id: data.player_id,
            name: data.player_name,
            season: data.season,
            stats,
            playerStats: stats,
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