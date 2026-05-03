import praw
import tweepy
import asyncio
from typing import List, Dict, Optional
import os
from dotenv import load_dotenv
from datetime import datetime, timedelta
import time
import logging

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class SocialMediaFetcher:
    def __init__(self):
        self.setup_reddit()
        self.setup_twitter()
        
    def setup_reddit(self):
        """Initialize Reddit API client"""
        try:
            self.reddit = praw.Reddit(
                client_id=os.getenv("REDDIT_CLIENT_ID"),
                client_secret=os.getenv("REDDIT_SECRET"),
                user_agent=os.getenv("REDDIT_USER_AGENT")
            )
            logger.info("Reddit API initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize Reddit API: {e}")
            self.reddit = None

    def setup_twitter(self):
        """Initialize Twitter API client"""
        try:
            bearer_token = os.getenv("TWITTER_BEARER_TOKEN")
            if bearer_token:
                self.twitter_client = tweepy.Client(bearer_token=bearer_token)
                logger.info("Twitter API initialized successfully")
            else:
                logger.error("Twitter bearer token not found")
                self.twitter_client = None
        except Exception as e:
            logger.error(f"Failed to initialize Twitter API: {e}")
            self.twitter_client = None

    def fetch_reddit_posts(self, subreddits: List[str] = None, limit: int = 50) -> List[Dict]:
        """Fetch posts and comments from specified subreddits"""
        if not self.reddit:
            logger.error("Reddit client not initialized")
            return []
        
        if not subreddits:
            subreddits = ['india', 'delhi', 'chandigarh', 'mumbai', 'bangalore']
        
        posts = []
        
        try:
            for subreddit_name in subreddits:
                try:
                    subreddit = self.reddit.subreddit(subreddit_name)
                    
                    # Fetch hot posts
                    for submission in subreddit.hot(limit=limit//len(subreddits)):
                        post_data = {
                            'id': f"reddit_{submission.id}",
                            'platform': 'Reddit',
                            'user_id': f"u/{submission.author.name}" if submission.author else "u/[deleted]",
                            'content': submission.title + " " + (submission.selftext or ""),
                            'timestamp': datetime.fromtimestamp(submission.created_utc),
                            'post_url': f"https://reddit.com{submission.permalink}",
                            'subreddit': subreddit_name,
                            'score': submission.score,
                            'num_comments': submission.num_comments
                        }
                        posts.append(post_data)
                        
                        # Fetch top comments
                        try:
                            submission.comments.replace_more(limit=0)
                            for comment in submission.comments[:5]:  # Top 5 comments
                                if hasattr(comment, 'body') and comment.body:
                                    comment_data = {
                                        'id': f"reddit_comment_{comment.id}",
                                        'platform': 'Reddit',
                                        'user_id': f"u/{comment.author.name}" if comment.author else "u/[deleted]",
                                        'content': comment.body,
                                        'timestamp': datetime.fromtimestamp(comment.created_utc),
                                        'post_url': f"https://reddit.com{submission.permalink}{comment.id}/",
                                        'subreddit': subreddit_name,
                                        'score': comment.score,
                                        'parent_post': submission.id
                                    }
                                    posts.append(comment_data)
                        except Exception as e:
                            logger.warning(f"Error fetching comments for post {submission.id}: {e}")
                            
                except Exception as e:
                    logger.error(f"Error fetching from subreddit {subreddit_name}: {e}")
                    continue
                    
        except Exception as e:
            logger.error(f"Error in Reddit fetching: {e}")
        
        logger.info(f"Fetched {len(posts)} Reddit posts/comments")
        return posts

    def fetch_twitter_posts(self, keywords: List[str] = None, limit: int = 50) -> List[Dict]:
        """Fetch tweets based on keywords or hashtags"""
        if not self.twitter_client:
            logger.error("Twitter client not initialized")
            return []
        
        if not keywords:
            keywords = ['#India', '#Delhi', '#Chandigarh', '#cybercrime', '#harassment']
        
        tweets = []
        
        try:
            # Create search query
            query = ' OR '.join(keywords) + ' -is:retweet lang:en'
            
            # Fetch tweets
            response = self.twitter_client.search_recent_tweets(
                query=query,
                max_results=min(limit, 100),  # Twitter API limit
                tweet_fields=['created_at', 'author_id', 'public_metrics', 'context_annotations'],
                user_fields=['username', 'name', 'location'],
                expansions=['author_id']
            )
            
            if response.data:
                # Create user lookup
                users = {}
                if response.includes and 'users' in response.includes:
                    for user in response.includes['users']:
                        users[user.id] = user
                
                for tweet in response.data:
                    user = users.get(tweet.author_id, {})
                    username = getattr(user, 'username', 'unknown')
                    
                    tweet_data = {
                        'id': f"twitter_{tweet.id}",
                        'platform': 'Twitter',
                        'user_id': f"@{username}",
                        'content': tweet.text,
                        'timestamp': tweet.created_at,
                        'post_url': f"https://twitter.com/{username}/status/{tweet.id}",
                        'retweet_count': tweet.public_metrics.get('retweet_count', 0) if hasattr(tweet, 'public_metrics') else 0,
                        'like_count': tweet.public_metrics.get('like_count', 0) if hasattr(tweet, 'public_metrics') else 0,
                        'reply_count': tweet.public_metrics.get('reply_count', 0) if hasattr(tweet, 'public_metrics') else 0
                    }
                    tweets.append(tweet_data)
                    
        except Exception as e:
            logger.error(f"Error fetching Twitter data: {e}")
        
        logger.info(f"Fetched {len(tweets)} tweets")
        return tweets

    def fetch_all_posts(self, reddit_subreddits: List[str] = None, twitter_keywords: List[str] = None, limit_per_platform: int = 25) -> List[Dict]:
        """Fetch posts from both Reddit and Twitter"""
        all_posts = []
        
        # Fetch Reddit posts
        reddit_posts = self.fetch_reddit_posts(reddit_subreddits, limit_per_platform)
        all_posts.extend(reddit_posts)
        
        # Add delay to avoid rate limiting
        time.sleep(1)
        
        # Fetch Twitter posts
        twitter_posts = self.fetch_twitter_posts(twitter_keywords, limit_per_platform)
        all_posts.extend(twitter_posts)
        
        # Sort by timestamp (newest first)
        all_posts.sort(key=lambda x: x['timestamp'], reverse=True)
        
        logger.info(f"Total posts fetched: {len(all_posts)}")
        return all_posts

# Global fetcher instance
social_media_fetcher = SocialMediaFetcher()