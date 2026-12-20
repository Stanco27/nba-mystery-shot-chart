from flask import Flask, jsonify, request
from flask_cors import CORS
from player import (
    get_random_starter_and_season,
    get_random_key_player_and_season,
    get_shot_chart,
    get_top_team_players_by_minutes,
)

app = Flask(__name__)
CORS(app)

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy"})

@app.route('/api/player', methods=['GET'])
def get_player():
    player_type = request.args.get("type", "starter")

    try:
        if player_type == "key-player":
            player_id, season, player_name, team_abbr, team_id = get_random_key_player_and_season()
        else:
            player_id, season, player_name, team_abbr, team_id = get_random_starter_and_season()

        team_logo_url = f"https://cdn.nba.com/logos/nba/{team_id}/primary/L/logo.svg"

        top_team_players = get_top_team_players_by_minutes(season, team_abbr)
        shot_data, player_stats = get_shot_chart(player_id, season)
        return jsonify({
            "player_id": player_id,
            "season": season,
            "player_name": player_name,
            "team_abbr": team_abbr,
            "team_id": team_id,
            "team_logo_url": team_logo_url,
            "top_team_players": top_team_players,
            "shot_data": shot_data.to_dict(orient="records"),
            "player_stats": player_stats.to_dict(orient="records")
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)