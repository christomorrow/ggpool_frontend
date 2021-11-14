import json
import os

from flask import Flask, send_from_directory


ui_base_path = os.path.abspath('dist')
#ui_static_path = os.path.join(ui_base_path, 'static')
ui_static_path = ui_base_path

app = Flask(__name__, static_folder=ui_base_path,
            static_url_path=ui_static_path)


@app.route('/')
def index():
    return send_from_directory(app.static_folder, 'index.html')


@app.route('/api/pool_info')
def pool_info():
    return json.dumps({
        'pool_netspaces': [
            {
                'date': '2021-11-08 05:22:59 PST',
                'size': 100.0,
                'region': 'Americas',
            },
            {
                'date': '2021-11-09 05:22:59 PST',
                'size': 120.0,
                'region': 'Americas',
            },
            {
                'date': '2021-11-10 05:22:59 PST',
                'size': 80.0,
                'region': 'Americas',
            },
            {
                'date': '2021-11-11 05:22:59 PST',
                'size': 150.0,
                'region': 'Americas',
            },
            {
                'date': '2021-11-12 05:22:59 PST',
                'size': 220.0,
                'region': 'Americas',
            },
            {
                'date': '2021-11-08 05:22:59 PST',
                'size': 240.0,
                'region': 'Europe',
            },
            {
                'date': '2021-11-09 05:22:59 PST',
                'size': 40.0,
                'region': 'Europe',
            },
            {
                'date': '2021-11-10 05:22:59 PST',
                'size': 20.0,
                'region': 'Europe',
            },
            {
                'date': '2021-11-11 05:22:59 PST',
                'size': 300.0,
                'region': 'Europe',
            },
            {
                'date': '2021-11-12 05:22:59 PST',
                'size': 100.0,
                'region': 'Europe',
            },
        ],
        'farmed_blocks': [
            {
                'block': '23456',
                'coin_hash': 'some coin hash',
                'farmer_id': 'some farmer_id',
                'luck': 'some luck',
                'elapsed': '1000 years ago',
                'amount': '0.0001 XCH',
            },
        ],
        'farmed_blocks': [
            {
                'block': '23456',
                'coin_hash': 'some coin hash',
                'farmer_id': 'some farmer_id',
                'luck': 'some luck',
                'elapsed': '1000 years ago',
                'amount': '0.0001 XCH',
            },
        ]
    })


@app.route('/api/leaderboard')
def leaderboard():
    return json.dumps({
        'leaders': [
            {
                'launcher_id': 'David\'s hash',
                'size': '39.530 PiB',
                'points': 546380,
                'joined': '16 weeks ago',
            },
        ]
    })


@app.route('/<path:path>')
def static_asset(path):
    return send_from_directory(app.static_url_path, path)
