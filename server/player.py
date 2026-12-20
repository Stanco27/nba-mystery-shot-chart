import random
from nba_api.stats.endpoints import leaguedashplayerstats, shotchartdetail, playerdashboardbyyearoveryear

def generate_seasons(start_year=1996, end_year=2025):
    return [f"{year}-{str(year + 1)[-2:]}" for year in range(start_year, end_year + 1)]

def get_random_starter_and_season():
    seasons = generate_seasons(1996, 2025)
    random_season = random.choice(seasons)
    
    stats = leaguedashplayerstats.LeagueDashPlayerStats(
        season=random_season,
        starter_bench_nullable="Starters"
    )
    df = stats.get_data_frames()[0]
    
    df = df[df["GP"] >= 50]
    
    random_player = df.sample(n=1).iloc[0]
    
    player_id = int(random_player["PLAYER_ID"])
    player_name = random_player["PLAYER_NAME"]
    team_abbr = random_player["TEAM_ABBREVIATION"]
    team_id = int(random_player["TEAM_ID"])
    
    print(f"Hit! Player ID: {player_id}")
    print(f"Random Season: {random_season} (Team: {team_abbr})")
    print(f"Player Name: {player_name}")
    print(f"Team: {team_abbr}")
    
    return player_id, random_season, player_name, team_abbr, team_id

def get_shot_chart(player_id, season):
    shot_data = shotchartdetail.ShotChartDetail(
        team_id=0,
        player_id=player_id,
        season_nullable=season,
        context_measure_simple="FGA"
    )

    cols = ['ACTION_TYPE', 'LOC_X', 'LOC_Y', 'SHOT_MADE_FLAG', 'SHOT_DISTANCE', 'SHOT_ZONE_BASIC', 'SHOT_ZONE_RANGE', 'SHOT_TYPE']
    df_shots = shot_data.get_data_frames()[0][cols]

    # Inspect relevant coordinate and status columns
    if not df_shots.empty:
        print(df_shots[['ACTION_TYPE', 'LOC_X', 'LOC_Y', 'SHOT_MADE_FLAG', 'SHOT_DISTANCE', 'SHOT_ZONE_BASIC', 'SHOT_ZONE_RANGE', 'SHOT_TYPE']].head())

    player_stats_average = playerdashboardbyyearoveryear.PlayerDashboardByYearOverYear(
        season=season,
        player_id=player_id,
        per_mode_detailed= "PerGame" 
    )

    cols = ['GROUP_VALUE', 'PTS', 'AST', 'REB', 'FG_PCT', 'FG3_PCT', 'STL', 'BLK', 'TOV', 'MIN', 'FG3A', 'FGA', 'FT_PCT']
    df_player_stats_average = (
        player_stats_average.overall_player_dashboard.get_data_frame()[cols]
        .rename(columns={
            "GROUP_VALUE": "SEASON", 
            "FGA": "FG2A"
            })
    )

    if not df_player_stats_average.empty:
        df_player_stats_average['FG2A'] = df_player_stats_average['FG2A'] - df_player_stats_average['FG3A']
        print(f"Player stats for {df_player_stats_average.iloc[0]['SEASON']}:")
        print(df_player_stats_average.head())
    
    return df_shots, df_player_stats_average

def get_top_team_players_by_minutes(season, team_abbr, limit=7):
    """Return the top N players on a team for a season by average minutes."""
    stats = leaguedashplayerstats.LeagueDashPlayerStats(
        season=season,
        per_mode_detailed="PerGame"
    )
    df = stats.get_data_frames()[0]

    team_df = df[
        (df["TEAM_ABBREVIATION"] == team_abbr)
        & (df["GP"] >= 20)
    ].copy()

    team_df = team_df.sort_values("MIN", ascending=False)
    return team_df.head(limit)["PLAYER_NAME"].tolist()


def get_random_key_player_and_season(start_year=2005, end_year=2025):
    """Choose a random player who was in the top seven in minutes for their team."""
    seasons = generate_seasons(start_year, end_year)

    for _ in range(10):
        random_season = random.choice(seasons)
        stats = leaguedashplayerstats.LeagueDashPlayerStats(
            season=random_season,
            per_mode_detailed="PerGame"
        )
        df = stats.get_data_frames()[0]

        eligible = df[(df["GP"] >= 20)].copy()
        if eligible.empty:
            continue

        # Rank players within each team using average minutes per game.
        eligible["TEAM_MINUTES_RANK"] = (
            eligible.groupby("TEAM_ABBREVIATION")["MIN"]
            .rank(method="first", ascending=False)
        )
        key_players = eligible[
            (eligible["TEAM_MINUTES_RANK"] <= 7)
        ]

        if key_players.empty:
            continue

        random_player = key_players.sample(n=1).iloc[0]
        player_id = int(random_player["PLAYER_ID"])
        player_name = random_player["PLAYER_NAME"]
        team_abbr = random_player["TEAM_ABBREVIATION"]
        team_id = int(random_player["TEAM_ID"])

        print(f"Hit! Key Player ID: {player_id}")
        print(f"Random Season: {random_season} (Team: {team_abbr})")
        print(f"Player Name: {player_name}")
        print(f"Team: {team_abbr}")

        return player_id, random_season, player_name, team_abbr, team_id

    raise RuntimeError("Could not find an eligible key player")

if __name__ == "__main__":
    player_id, season, player_name, team_abbr, team_id = get_random_starter_and_season()
    get_shot_chart(player_id, season)