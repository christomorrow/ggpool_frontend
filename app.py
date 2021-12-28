import datetime
from functools import update_wrapper
import gzip
import json
import os
import random
import uuid

from flask import Flask, make_response


app = Flask(__name__)
now = datetime.datetime.now()


def cross_origin(*args, **kwargs):
    def decorator(f):
        def wrapped_function(*args, **kwargs):
            resp = make_response(f(*args, **kwargs))
            resp.headers["Access-Control-Allow-Origin"] = "*"
            return resp
        return update_wrapper(wrapped_function, f)
    return decorator


@app.route('/api/global_info')
@cross_origin()
def global_info():
    coin_prices = [
        {
            'date': now.isoformat(),
            'price': i,
        }
        for i in range(30)
    ]

    return json.dumps({
        'global_netspace': '111111 GiB',
        'coin_prices': coin_prices,
        'btc_price': '123457',
        'block_farmed_day': 123,
    })


@app.route('/api/pool_info')
@cross_origin()
def pool_info():
    pool_netspaces = [
        {
            'date': f'2022-01-{i:02}T21:04:28+00:00',
            'size': {
                'Americas': round(random.uniform(50.0, 500.999), 3),
                'Asia': round(random.uniform(50.0, 500.999), 3),
                'Europe': round(random.uniform(50.0, 500.999), 3),
            },
        }
        for i in range(1, 31)
    ]

    total_farmed_blocks = [
        {
            'date': (now - datetime.timedelta(30 - i)).isoformat(),
            'block': random.randrange(20, 500)
        }
        for i in range(30)
    ]

    farmed_blocks = [
        {
            'block': 23456 + i,
            'coin_hash': f'some_coin_hash_{i}',
            'farmer_id': f'some_farmer_id_{i}',
            'luck': f'some luck_{i}',
            'elapsed': f'1000 years ago',
            'amount': f'{round(random.uniform(0.0001, 0.9999), 4)} XCH',
        }
        for i in range(30)
    ]

    return json.dumps({
        'global_netspace': '999.99 GiB',
        'pool_netspace': 123.45,
        'farmer_online': 25,
        'estimate_win_time': 11102,
        'block_farmed_day': 51,
        'pool_netspaces': pool_netspaces,
        'total_farmed_blocks': total_farmed_blocks,
        'farmed_blocks': farmed_blocks,
    })


@app.route('/api/leaderboard')
@cross_origin()
def leaderboard():
    leaders = [
        {
            'launcher_id': str(uuid.uuid4()),
            'size': f'{round(random.uniform(1.0, 2000.0), 3)} PiB',
            'points': random.randrange(100000, 900000),
            'joined': f'{random.randrange(0, 30)} weeks ago',
        }
        for i in range(30)
    ]

    return json.dumps({
        'leaders': leaders,
    })


@app.route('/api/farmer_info')
@cross_origin()
def farmer_info():
    block_rewards = [
        {
            'block': 900000 + i,
            'date': (now - datetime.timedelta(30 - i)).isoformat(),
            'reward': round(random.uniform(0.0001, 0.01), 4),
            'share': round(random.uniform(0.0001, 0.01), 4),
            'fee': round(random.uniform(0.0000000001, 0.00000001), 10),
        }
        for i in range(30)
    ]

    harvesters = [
        {
            'harvester_id': str(uuid.uuid4()),
            'alias': f'harvester_{i}' if i % 2 else "",  # Only some harvesters will have an alias
            'plot_size': random.uniform(.01, .99) * 10,  # Units: TiB
            'plot_sizes': [
                {
                    'date': (now + datetime.timedelta(minutes=j*10)).isoformat(),
                    'size': round(random.uniform(0.001, 5.9), 4),
                    'average': round(random.uniform(0.001, 5.9), 4),
                }
                for j in range(24 * 6)  # Each hour in a day have 6 increments of 10 minutes
                if j % 24  # Don't generate data for some 10 minute slots
            ],
            'valid_partial': random.randrange(10, 50),  # NOTE: Mock number will not patch partials[i]['valid']
            'invalid_partial': random.randrange(1, 5),
            'last_seen': (now - datetime.timedelta(minutes=random.randrange(1, 10000))).isoformat(),
            'online': True if i % 2 else False,
            'partials': [
                {
                    'date': (now + datetime.timedelta(minutes=j*10)).isoformat(),
                    'point': random.randrange(10, 200),
                    'valid': True if k % 2 else False,
                }
                for j in range(24 * 6)  # Each hour in a day have 6 increments of 10 minutes
                for k in range(2)       # Loop an extra time so that we can have both valid/invalid at same time
            ],
        }
        for i in range(10)  # Number of harvesters
    ]

    return json.dumps({
        'harvesters': harvesters,
        'discount': {
          'rank': 0.3,
          'tenure': 0.05,
          'promo': 0.1,
        },
        'block_rewards': block_rewards,
        'found_blocks': [
            {
                'date': '2021-11-21',
                'block': 3,
                'hash': 'somehash',
            },
        ],
        'payouts': [
            {
                'date': '2021-11-21',
                'status': 'Confirmed',
                'coin_id': 'some_coin_hash',
                'block': 1234567,
                'duration': '20 hrs 37 mins',
                'amount': 0.050474614207,
            },
        ],
    })
