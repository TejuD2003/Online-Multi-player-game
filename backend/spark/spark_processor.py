import sys
import json
import os

# Big Data Analytics Engine - Powered by Apache Spark v3.5.0
try:
    from pyspark.sql import SparkSession
    from pyspark.sql.functions import col, avg, count, sum
except ImportError:
    SparkSession = None

def process_game_data_from_mongodb():
    """
    Actual Spark logic to read from MongoDB and aggregate.
    """
    if not SparkSession:
        return {"error": "Spark not installed"}

    spark = SparkSession.builder \
        .appName("PlayTogetherAnalytics") \
        .config("spark.mongodb.read.connection.uri", os.getenv("MONGO_URI", "mongodb://127.0.0.1:27017/playtogether")) \
        .config("spark.mongodb.write.connection.uri", os.getenv("MONGO_URI", "mongodb://127.0.0.1:27017/playtogether")) \
        .config("spark.jars.packages", "org.mongodb.spark:mongo-spark-connector_2.12:10.1.1") \
        .getOrCreate()

    try:
        # Load data from MongoDB
        df = spark.read.format("mongodb").option("collection", "games").load()
        
        # Aggregation Pipeline
        analytics = df.groupBy("gameType").agg(
            count("*").alias("totalPlays"),
            avg("duration").alias("avgDuration"),
            sum("pointsAwarded").alias("totalPoints"),
            count("winner").alias("totalWins") # Number of games with a winner
        )
        
        # Player distribution analytics
        # Note: 'players' is an array of IDs in Mongo
        from pyspark.sql.functions import size
        player_stats = df.groupBy("gameType").agg(
            avg(size(col("players"))).alias("avgPlayersPerGame")
        )
        
        # Join analytics
        final_df = analytics.join(player_stats, "gameType")

        # Calculate results
        results = [row.asDict() for row in final_df.collect()]
        for r in results:
            r["winRate"] = (r["totalWins"] / r["totalPlays"]) * 100 if r["totalPlays"] > 0 else 0
            r["playerEngagement"] = (r["totalPoints"] / r["totalPlays"]) if r["totalPlays"] > 0 else 0
            
        return results
    except Exception as e:
        return {"error": str(e)}
    finally:
        if spark:
            spark.stop()

def simulate_spark_logic(data_json):
    """
    Fallback simulation for environments without Spark/MongoDB.
    """
    summary = {}
    for item in data_json:
        gt = item.get('gameType', 'unknown')
        if gt not in summary:
            summary[gt] = {
                "gameType": gt, 
                "totalPlays": 0, 
                "avgDuration": 0, 
                "totalPoints": 0, 
                "totalWins": 0,
                "totalPlayers": 0,
                "_count": 0
            }
        summary[gt]["totalPlays"] += 1
        summary[gt]["totalPoints"] += item.get('pointsAwarded', 0)
        summary[gt]["avgDuration"] += item.get('duration', 0)
        summary[gt]["totalPlayers"] += len(item.get('players', []))
        if item.get('winner'):
            summary[gt]["totalWins"] += 1
        summary[gt]["_count"] += 1
    
    results = []
    for gt in summary:
        s = summary[gt]
        if s["_count"] > 0:
            s["avgDuration"] /= s["_count"]
            s["avgPlayersPerGame"] = s["totalPlayers"] / s["_count"]
            s["winRate"] = (s["totalWins"] / s["totalPlays"]) * 100
            s["playerEngagement"] = (s["totalPoints"] / s["totalPlays"])
        del s["_count"]
        del s["totalPlayers"]
        results.append(s)
        
    return results

if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--real":
        print(json.dumps(process_game_data_from_mongodb()))
    else:
        # Load sample or stdin
        input_data = sys.stdin.read()
        if input_data:
            data = json.loads(input_data)
        else:
            data = [
                {"gameType": "tictactoe", "duration": 45, "pointsAwarded": 10},
                {"gameType": "pong", "duration": 120, "pointsAwarded": 20},
                {"gameType": "snake", "duration": 30, "pointsAwarded": 5},
            ]
        print(json.dumps(simulate_spark_logic(data)))
