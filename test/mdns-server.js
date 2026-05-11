'use strict'

var tape = require('tape')
var Server = require('../lib/mdns-server')

tape('mdns server responds to DNS-SD service enumeration meta-query', function (t) {
  var server = new Server({ multicast: false })
  var responses = []

  server.mdns.respond = function (packet, cb) {
    responses.push(packet)
    if (cb) cb()
  }

  server.register([
    { name: '_http._tcp.local', type: 'PTR', ttl: 28800, data: 'Web._http._tcp.local' },
    { name: '_http._tcp.local', type: 'PTR', ttl: 28800, data: 'Other Web._http._tcp.local' },
    { name: '_printer._tcp.local', type: 'PTR', ttl: 28800, data: 'Printer._printer._tcp.local' }
  ])

  server._respondToQuery({
    questions: [{ name: '_services._dns-sd._udp.local', type: 'PTR' }]
  })

  t.equal(responses.length, 1)
  t.deepEqual(responses[0].answers, [
    { name: '_services._dns-sd._udp.local', type: 'PTR', ttl: 28800, data: '_http._tcp.local' },
    { name: '_services._dns-sd._udp.local', type: 'PTR', ttl: 28800, data: '_printer._tcp.local' }
  ])
  t.deepEqual(responses[0].additionals, [])

  server.mdns.destroy()
  t.end()
})
