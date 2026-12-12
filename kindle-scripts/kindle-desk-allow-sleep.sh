#!/bin/sh
# Name: Kindle Desk - allow sleep
# Author: Vinicius
# DontUseFBInk

# Turns the Kindle's screensaver back on (undo for Kindle Desk's "stay awake").
lipc-set-prop com.lab126.powerd preventScreenSaver 0
